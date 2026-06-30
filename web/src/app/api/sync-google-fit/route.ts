import { NextResponse } from 'next/server';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

let app;
let db: any = null;
const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== "your_api_key_here";

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
  } catch (e) {
    console.warn("Firestore init failed in API: ", e);
  }
}

export async function POST(request: Request) {
  try {
    const { uid, isMock, googleAccessToken } = await request.json();

    if (!uid) {
      return NextResponse.json({ success: false, message: 'Missing user UID' }, { status: 400 });
    }

    const todayStr = new Date().toISOString().substring(0, 10);

    // ----------------------------------------------------
    // MOCK MODE SYNCHRONIZATION
    // ----------------------------------------------------
    if (isMock || !googleAccessToken) {
      // Simulate random activity sync
      const simulatedSteps = Math.floor(Math.random() * 1500) + 500;
      const simulatedDistance = parseFloat((simulatedSteps * 0.0007).toFixed(2));
      const simulatedCalories = Math.floor(simulatedSteps * 0.04);
      const simulatedMins = Math.floor(simulatedSteps * 0.006);

      // Log success in Firestore if db is available
      if (db) {
        try {
          await addDoc(collection(db, 'users', uid, 'sync_logs'), {
            timestamp: serverTimestamp(),
            status: 'success',
            syncedMetrics: {
              steps: simulatedSteps,
              distance: simulatedDistance,
              calories: simulatedCalories,
              activeMinutes: simulatedMins
            }
          });
        } catch (e) {
          console.warn("Could not write mock sync log to Firestore: ", e);
        }
      }

      return NextResponse.json({
        success: true,
        source: 'mock_google_fit',
        steps: simulatedSteps,
        distance: simulatedDistance,
        calories: simulatedCalories,
        activeMinutes: simulatedMins,
        timestamp: new Date().toISOString()
      });
    }

    // ----------------------------------------------------
    // LIVE GOOGLE FIT API SYNCHRONIZATION
    // ----------------------------------------------------
    // Calculate start and end of today in nanoseconds (Google Fit requirement)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startTimeMillis = startOfToday.getTime();

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const endTimeMillis = endOfToday.getTime();

    // Query Google Fit aggregate dataset endpoint
    // Document: https://developers.google.com/fit/rest/v1/aggregate
    const googleFitUrl = 'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate';
    const body = {
      aggregateBy: [
        { dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps' },
        { dataSourceId: 'derived:com.google.distance.delta:com.google.android.gms:merge_distance_delta' },
        { dataSourceId: 'derived:com.google.calories.expended:com.google.android.gms:merge_calories_expended' },
        { dataSourceId: 'derived:com.google.active_minutes:com.google.android.gms:merge_active_minutes' }
      ],
      bucketByTime: { durationMillis: 86400000 }, // Aggregate for full day
      startTimeMillis,
      endTimeMillis
    };

    const fitResponse = await fetch(googleFitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${googleAccessToken}`
      },
      body: JSON.stringify(body)
    });

    if (!fitResponse.ok) {
      const errorText = await fitResponse.text();
      // Log failure log in Firestore
      if (db) {
        await addDoc(collection(db, 'users', uid, 'sync_logs'), {
          timestamp: serverTimestamp(),
          status: 'failed',
          error: `Google Fit API Error: ${fitResponse.statusText} (${errorText})`
        });
      }
      return NextResponse.json({ success: false, message: `Google Fit API failed: ${fitResponse.statusText}` }, { status: 400 });
    }

    const fitData = await fitResponse.json();

    // Parse aggregates from Google Fit response
    let steps = 0;
    let distance = 0;
    let calories = 0;
    let activeMinutes = 0;

    if (fitData.bucket && fitData.bucket.length > 0) {
      const bucket = fitData.bucket[0];
      if (bucket.dataset) {
        bucket.dataset.forEach((set: any) => {
          if (set.point && set.point.length > 0) {
            set.point.forEach((point: any) => {
              // point.value contains an array of metrics
              const source = set.dataSourceId || '';
              point.value.forEach((val: any) => {
                if (source.includes('step_count')) {
                  steps += val.intVal || 0;
                } else if (source.includes('distance')) {
                  distance += val.fpVal || 0; // meters
                } else if (source.includes('calories')) {
                  calories += val.fpVal || 0; // kcal
                } else if (source.includes('active_minutes')) {
                  activeMinutes += val.intVal || 0;
                }
              });
            });
          }
        });
      }
    }

    // Convert distance from meters to kilometers
    distance = parseFloat((distance / 1000).toFixed(2));
    calories = Math.round(calories);

    // Save aggregated values in Firestore
    if (db) {
      const fitnessDocRef = doc(db, 'daily_fitness', `${uid}_${todayStr}`);
      
      // Fetch current stats from Firestore to merge activity (update only changed values)
      const currentSnap = await getDoc(fitnessDocRef);
      const currentData = currentSnap.exists() ? currentSnap.data() : { steps: 0, distance: 0, calories: 0, activeMinutes: 0 };
      
      // Update only if Google Fit data is greater or different (prevent duplicates/loss)
      const finalSteps = Math.max(steps, currentData.steps || 0);
      const finalDistance = Math.max(distance, currentData.distance || 0);
      const finalCalories = Math.max(calories, currentData.calories || 0);
      const finalMins = Math.max(activeMinutes, currentData.activeMinutes || 0);

      await setDoc(fitnessDocRef, {
        uid,
        date: todayStr,
        steps: finalSteps,
        distance: finalDistance,
        calories: finalCalories,
        activeMinutes: finalMins,
        lastSyncedAt: serverTimestamp()
      });

      // Write sync log in user history
      await addDoc(collection(db, 'users', uid, 'sync_logs'), {
        timestamp: serverTimestamp(),
        status: 'success',
        syncedMetrics: {
          steps: finalSteps,
          distance: finalDistance,
          calories: finalCalories,
          activeMinutes: finalMins
        }
      });
    }

    return NextResponse.json({
      success: true,
      source: 'live_google_fit',
      steps,
      distance,
      calories,
      activeMinutes,
      timestamp: new Date().toISOString()
    });

  } catch (err: any) {
    console.error('Fit Aggregator Endpoint Error: ', err);
    return NextResponse.json({ success: false, message: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
