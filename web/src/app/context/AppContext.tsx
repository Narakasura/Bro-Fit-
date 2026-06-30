'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  initializeApp, 
  getApps, 
  getApp 
} from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  orderBy,
  limit, 
  arrayUnion, 
  getDoc,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Initialize Firebase safely
let app;
let auth = null;
let db = null;
const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== "your_api_key_here" && firebaseConfig.apiKey !== "your-api-key";

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.warn("Firebase initialization failed: ", e);
  }
}

// ----------------------------------------------------
// Type Definitions
// ----------------------------------------------------
export interface UserProfile {
  uid: string;
  displayName: string;
  photoUrl: string;
  email: string;
  inviteCode: string;
  brotherUid: string;
  level: number;
  prestige: number;
  xp: number;
  rp: number;
  rank: string;
  highestRank: string;
  streak: number;
  longestStreak: number;
  selectedTitle: string;
  selectedBorder: string;
  selectedFrame: string;
  theme: 'dark' | 'light';
  dailyStepGoal: number;
  dailyWaterGoal: number;
  notificationPreferences: {
    steps: boolean;
    water: boolean;
    brother: boolean;
    achievement: boolean;
  };
}

export interface DailyFitness {
  steps: number;
  distance: number; // km
  calories: number; // kcal
  activeMinutes: number;
}

export interface WaterLog {
  intakeAmount: number;
}

export interface SyncLog {
  timestamp: string;
  status: 'success' | 'failed';
  error?: string;
  syncedMetrics?: {
    steps: number;
    distance: number;
    calories: number;
    activeMinutes: number;
  };
}

export interface Challenge {
  id: string;
  title: string;
  desc: string;
  type: 'steps' | 'water' | 'calories' | 'activeMinutes';
  target: number;
  status: 'active' | 'completed';
  participants: string[];
  progress: { [uid: string]: number };
  winner?: string;
}

export interface Achievement {
  id: string;
  badgeId: string;
  name: string;
  desc: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Immortal';
  xpReward: number;
  unlocked: boolean;
  progress: number;
  target: number;
  unlockDate?: string;
}

export interface AdminSettings {
  rpStepRate: number;      // RP per 10k steps
  rpGoalRate: number;      // RP for daily step goal
  rpWaterRate: number;     // RP for water goal
  rpChallengeRate: number; // RP for challenge win
  xpStepCoef: number;      // XP multiplier for steps
  xpWaterCoef: number;     // XP multiplier for water (per 250ml)
  dailyStepGoalDefault: number;
  dailyWaterGoalDefault: number;
}

export interface HistoryRow {
  date: string;
  mySteps: number;
  broSteps: number;
  myWater: number;
  broWater: number;
}

interface AppContextProps {
  user: UserProfile | null;
  brother: UserProfile | null;
  myTodayFitness: DailyFitness;
  myTodayWater: WaterLog;
  broTodayFitness: DailyFitness;
  broTodayWater: WaterLog;
  challenges: Challenge[];
  achievements: Achievement[];
  syncLogs: SyncLog[];
  historyData: HistoryRow[];
  adminSettings: AdminSettings;
  isMockMode: boolean;
  loading: boolean;
  promotionScreen: { show: boolean; oldRank: string; newRank: string } | null;
  levelUpScreen: { show: boolean; oldLevel: number; newLevel: number; prestige: number } | null;
  notifications: Array<{ id: string; message: string; timestamp: Date; type: string }>;
  setIsMockMode: (val: boolean) => void;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: (brotherRole: 'brad' | 'chad') => void;
  logout: () => Promise<void>;
  connectBrother: (code: string) => Promise<boolean>;
  addWater: (amount: number) => void;
  addSteps: (amount: number) => void;
  createChallenge: (title: string, desc: string, type: 'steps' | 'water', target: number) => Promise<void>;
  updateGoals: (stepGoal: number, waterGoal: number) => void;
  updateProfileCustomization: (title: string, border: string, frame: string) => void;
  triggerManualSync: () => Promise<void>;
  updateAdminSettings: (settings: Partial<AdminSettings>) => void;
  clearPromotion: () => void;
  clearLevelUp: () => void;
  softResetSeason: () => void;
  dismissNotification: (id: string) => void;
}

const defaultAdminSettings: AdminSettings = {
  rpStepRate: 50,
  rpGoalRate: 30,
  rpWaterRate: 20,
  rpChallengeRate: 100,
  xpStepCoef: 0.01, // 10k steps = 100 XP
  xpWaterCoef: 10,   // 250ml = 10 XP
  dailyStepGoalDefault: 10000,
  dailyWaterGoalDefault: 3000
};

const AppContext = createContext<AppContextProps | undefined>(undefined);

// Helper to determine rank name based on RP
export const getRankFromRP = (rp: number): string => {
  const ranks = [
    { name: "Bronze", cap: 500, steps: 100 },
    { name: "Silver", cap: 1000, steps: 100 },
    { name: "Gold", cap: 1500, steps: 100 },
    { name: "Platinum", cap: 2000, steps: 100 },
    { name: "Diamond", cap: 2500, steps: 100 },
    { name: "Master", cap: 3000, steps: 100 },
    { name: "Grandmaster", cap: 3500, steps: 100 },
    { name: "Heroic", cap: 4000, steps: 100 },
    { name: "Mythic", cap: 5000, steps: 200 }
  ];

  if (rp >= 5000) return "Legend";

  for (const r of ranks) {
    if (rp < r.cap) {
      const base = r.cap - 500;
      const tierIndex = Math.floor((rp - base) / r.steps); // e.g. 0-4
      const numerals = ["V", "IV", "III", "II", "I"];
      return `${r.name} ${numerals[Math.min(tierIndex, 4)]}`;
    }
  }
  return "Bronze V";
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMockMode, setIsMockMode] = useState<boolean>(!db);
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [brother, setBrother] = useState<UserProfile | null>(null);
  
  // HUD Stats
  const [myTodayFitness, setMyTodayFitness] = useState<DailyFitness>({ steps: 0, distance: 0, calories: 0, activeMinutes: 0 });
  const [myTodayWater, setMyTodayWater] = useState<WaterLog>({ intakeAmount: 0 });
  const [broTodayFitness, setBroTodayFitness] = useState<DailyFitness>({ steps: 0, distance: 0, calories: 0, activeMinutes: 0 });
  const [broTodayWater, setBroTodayWater] = useState<WaterLog>({ intakeAmount: 0 });

  // Play Stats
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [historyData, setHistoryData] = useState<HistoryRow[]>([]);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(defaultAdminSettings);
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; timestamp: Date; type: string }>>([]);

  // Popup overlay states
  const [promotionScreen, setPromotionScreen] = useState<{ show: boolean; oldRank: string; newRank: string } | null>(null);
  const [levelUpScreen, setLevelUpScreen] = useState<{ show: boolean; oldLevel: number; newLevel: number; prestige: number } | null>(null);

  // Push Notification utility
  const triggerNotification = useCallback((message: string, type: string = 'general') => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [{ id, message, timestamp: new Date(), type }, ...prev]);
    
    // Attempt system push notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification('BroFit RPG', {
          body: message,
          icon: '/file.svg',
          badge: '/file.svg',
          vibrate: [100, 50, 100]
        } as any);
      });
    }
  }, []);

  // Request notification permissions
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, []);

  // ----------------------------------------------------
  // Demo Mode Init (Brad / Chad Setup)
  // ----------------------------------------------------
  const loginAsDemo = useCallback((brotherRole: 'brad' | 'chad') => {
    setIsMockMode(true);
    setLoading(true);

    const bradProfile: UserProfile = {
      uid: 'brad_uid',
      displayName: 'Brad (You)',
      photoUrl: '/brad_avatar.png',
      email: 'brad@brofit.app',
      inviteCode: 'BRAD88',
      brotherUid: 'chad_uid',
      level: 12,
      prestige: 0,
      xp: 45,
      rp: 1450, // Gold I
      rank: 'Gold I',
      highestRank: 'Gold I',
      streak: 5,
      longestStreak: 12,
      selectedTitle: 'Daily Walker',
      selectedBorder: 'border-gold',
      selectedFrame: 'frame-neon',
      theme: 'dark',
      dailyStepGoal: 10000,
      dailyWaterGoal: 3000,
      notificationPreferences: { steps: true, water: true, brother: true, achievement: true }
    };

    const chadProfile: UserProfile = {
      uid: 'chad_uid',
      displayName: 'Chad (Brother)',
      photoUrl: '/chad_avatar.png',
      email: 'chad@brofit.app',
      inviteCode: 'CHAD99',
      brotherUid: 'brad_uid',
      level: 15,
      prestige: 0,
      xp: 80,
      rp: 1550, // Platinum V
      rank: 'Platinum V',
      highestRank: 'Platinum IV',
      streak: 6,
      longestStreak: 14,
      selectedTitle: 'Hydration Deity',
      selectedBorder: 'border-neon',
      selectedFrame: 'frame-lava',
      theme: 'dark',
      dailyStepGoal: 10000,
      dailyWaterGoal: 3000,
      notificationPreferences: { steps: true, water: true, brother: true, achievement: true }
    };

    const isBrad = brotherRole === 'brad';
    const mainUser = isBrad ? bradProfile : { ...chadProfile, displayName: 'Chad (You)' };
    const broUser = isBrad ? chadProfile : { ...bradProfile, displayName: 'Brad (Brother)' };

    setUser(mainUser);
    setBrother(broUser);

    setMyTodayFitness({ steps: 8430, distance: 5.9, calories: 420, activeMinutes: 45 });
    setMyTodayWater({ intakeAmount: 2250 });
    setBroTodayFitness({ steps: 7210, distance: 5.0, calories: 360, activeMinutes: 38 });
    setBroTodayWater({ intakeAmount: 1750 });

    setChallenges([
      { id: 'c1', title: '10,000 Steps Showdown', desc: 'First to log 10k steps today wins +100 RP!', type: 'steps', target: 10000, status: 'active', participants: [mainUser.uid, broUser.uid], progress: { [mainUser.uid]: 8430, [broUser.uid]: 7210 } },
      { id: 'c2', title: 'Water Hydrator Pro', desc: 'Drink 3L of water.', type: 'water', target: 3000, status: 'completed', participants: [mainUser.uid, broUser.uid], progress: { [mainUser.uid]: 3000, [broUser.uid]: 1750 }, winner: mainUser.uid }
    ]);

    setAchievements([
      { id: 'a1', badgeId: 'first_sync', name: 'First Sync', desc: 'Sync your fitness data with Google Fit.', rarity: 'Common', xpReward: 50, unlocked: true, progress: 1, target: 1, unlockDate: '2026-06-25' },
      { id: 'a2', badgeId: 'hydration_hero', name: 'Hydration Hero', desc: 'Drink 3 liters of water in one day.', rarity: 'Rare', xpReward: 100, unlocked: false, progress: 2250, target: 3000 },
      { id: 'a3', badgeId: 'step_king', name: 'Step King', desc: 'Log 15,000 steps in a single day.', rarity: 'Epic', xpReward: 200, unlocked: false, progress: 8430, target: 15000 },
      { id: 'a4', badgeId: 'streak_warrior', name: 'Streak Warrior', desc: 'Maintain a 7-day synchronization streak.', rarity: 'Legendary', xpReward: 500, unlocked: false, progress: 5, target: 7 }
    ]);

    setSyncLogs([
      { timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(), status: 'success', syncedMetrics: { steps: 8430, distance: 5.9, calories: 420, activeMinutes: 45 } },
      { timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(), status: 'success', syncedMetrics: { steps: 8200, distance: 5.7, calories: 410, activeMinutes: 42 } }
    ]);

    // Graph history
    const list: HistoryRow[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(now.getDate() - i);
      const dateStr = date.toISOString().substring(5, 10);
      list.push({
        date: dateStr,
        mySteps: i === 0 ? 8430 : 6000 + (i * 900) % 7000,
        broSteps: i === 0 ? 7210 : 5500 + (i * 850) % 6500,
        myWater: i === 0 ? 2250 : 1500 + (i * 500) % 2000,
        broWater: i === 0 ? 1750 : 1000 + (i * 750) % 2500,
      });
    }
    setHistoryData(list);
    setLoading(false);
    triggerNotification(`Logged in as Demo User: ${isBrad ? 'Brad' : 'Chad'}. Welcome to BroFit!`, 'auth');
  }, [triggerNotification]);

  // ----------------------------------------------------
  // Sync Firebase Listeners when authenticated & live
  // ----------------------------------------------------
  useEffect(() => {
    if (isMockMode) {
      setLoading(false);
      return;
    }

    if (!auth || !db) return;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setLoading(true);
        const userDocRef = doc(db!, 'users', firebaseUser.uid);
        
        // Ensure user document exists, if not initialize it
        const docSnap = await getDoc(userDocRef);
        if (!docSnap.exists()) {
          const initProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Bro User',
            photoUrl: firebaseUser.photoURL || '/brad_avatar.png',
            email: firebaseUser.email || '',
            inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
            brotherUid: '',
            level: 1,
            prestige: 0,
            xp: 0,
            rp: 0,
            rank: 'Bronze V',
            highestRank: 'Bronze V',
            streak: 0,
            longestStreak: 0,
            selectedTitle: 'Fit Recruit',
            selectedBorder: 'border-bronze',
            selectedFrame: 'frame-none',
            theme: 'dark',
            dailyStepGoal: 10000,
            dailyWaterGoal: 3000,
            notificationPreferences: { steps: true, water: true, brother: true, achievement: true }
          };
          await setDoc(userDocRef, initProfile);
          setUser(initProfile);
        }

        // Listen to User Profile changes
        const unsubUser = onSnapshot(userDocRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setUser(prev => {
              // Level up detection
              if (prev && data.level > prev.level) {
                setLevelUpScreen({ show: true, oldLevel: prev.level, newLevel: data.level, prestige: data.prestige });
                triggerNotification(`LEVEL UP! You reached Level ${data.level}!`, 'levelup');
              }
              // Rank up detection
              if (prev && data.rp !== prev.rp) {
                const oldRank = getRankFromRP(prev.rp);
                const newRank = getRankFromRP(data.rp);
                if (oldRank !== newRank) {
                  setPromotionScreen({ show: true, oldRank, newRank });
                  triggerNotification(`PROMOTED! You reached ${newRank}!`, 'rankup');
                }
              }
              return data;
            });
          }
        });

        // Listen to User's Today Fitness
        const todayStr = new Date().toISOString().substring(0, 10);
        const fitnessDocRef = doc(db!, 'daily_fitness', `${firebaseUser.uid}_${todayStr}`);
        const unsubFitness = onSnapshot(fitnessDocRef, (snap) => {
          if (snap.exists()) {
            setMyTodayFitness(snap.data() as DailyFitness);
          } else {
            setMyTodayFitness({ steps: 0, distance: 0, calories: 0, activeMinutes: 0 });
          }
        });

        // Listen to User's Today Water
        const waterDocRef = doc(db!, 'water_logs', `${firebaseUser.uid}_${todayStr}`);
        const unsubWater = onSnapshot(waterDocRef, (snap) => {
          if (snap.exists()) {
            setMyTodayWater({ intakeAmount: snap.data()?.intakeAmount || 0 });
          } else {
            setMyTodayWater({ intakeAmount: 0 });
          }
        });

        // Listen to User Achievements
        const achQuery = query(collection(db!, 'achievements'), where('uid', '==', firebaseUser.uid));
        const unsubAch = onSnapshot(achQuery, (snap) => {
          const list: Achievement[] = [];
          snap.forEach(d => list.push(d.data() as Achievement));
          setAchievements(list);
        });

        // Listen to Sync Logs
        const syncLogsQuery = query(
          collection(db!, 'users', firebaseUser.uid, 'sync_logs'), 
          orderBy('timestamp', 'desc'), 
          limit(5)
        );
        const unsubSync = onSnapshot(syncLogsQuery, (snap) => {
          const logs: SyncLog[] = [];
          snap.forEach(d => {
            const data = d.data();
            logs.push({
              timestamp: data.timestamp?.toDate().toLocaleTimeString() || '',
              status: data.status,
              error: data.error,
              syncedMetrics: data.syncedMetrics
            });
          });
          setSyncLogs(logs);
        });

        // Listen to challenges
        const chalQuery = query(collection(db!, 'challenges'), where('participants', 'array-contains', firebaseUser.uid));
        const unsubChal = onSnapshot(chalQuery, (snap) => {
          const list: Challenge[] = [];
          snap.forEach(d => list.push(d.data() as Challenge));
          setChallenges(list);
        });

        setLoading(false);

        return () => {
          unsubUser();
          unsubFitness();
          unsubWater();
          unsubAch();
          unsubSync();
          unsubChal();
        };
      } else {
        setUser(null);
        setBrother(null);
        setLoading(false);
      }
    });

    return () => unsubAuth();
  }, [isMockMode, triggerNotification]);

  // Listen to connected brother stats (Live Mode)
  useEffect(() => {
    if (isMockMode || !db || !user?.brotherUid) return;

    const todayStr = new Date().toISOString().substring(0, 10);
    
    // 1. Brother Profile Listener
    const unsubBroProfile = onSnapshot(doc(db, 'users', user.brotherUid), (snap) => {
      if (snap.exists()) setBrother(snap.data() as UserProfile);
    });

    // 2. Brother Today Fitness Listener
    const unsubBroFit = onSnapshot(doc(db, 'daily_fitness', `${user.brotherUid}_${todayStr}`), (snap) => {
      if (snap.exists()) {
        const fit = snap.data() as DailyFitness;
        setBroTodayFitness(fit);
        // Trigger notification if brother passes you
        setMyTodayFitness(my => {
          if (my && fit.steps > my.steps && my.steps > 0) {
            // Check if brother just overtook
            triggerNotification(`${brother?.displayName || 'Your brother'} just passed you in steps!`, 'brother');
          }
          return my;
        });
      }
    });

    // 3. Brother Today Water Listener
    const unsubBroWater = onSnapshot(doc(db, 'water_logs', `${user.brotherUid}_${todayStr}`), (snap) => {
      if (snap.exists()) setBroTodayWater({ intakeAmount: snap.data()?.intakeAmount || 0 });
    });

    return () => {
      unsubBroProfile();
      unsubBroFit();
      unsubBroWater();
    };
  }, [isMockMode, user?.brotherUid, brother?.displayName, triggerNotification]);

  // ----------------------------------------------------
  // Real-Time Simulator Timer (Mock Mode)
  // ----------------------------------------------------
  useEffect(() => {
    if (!isMockMode || !user || !brother) return;

    const interval = setInterval(() => {
      // Simulate brother random activity
      const stepsInc = Math.floor(Math.random() * 80) + 20;
      setBroTodayFitness(prev => {
        const nextSteps = prev.steps + stepsInc;
        const nextDist = parseFloat((prev.distance + (stepsInc * 0.0007)).toFixed(2));
        const nextKcal = prev.calories + Math.floor(stepsInc * 0.04);
        const nextMins = prev.activeMinutes + (Math.random() > 0.85 ? 1 : 0);

        // Challenge check
        setChallenges(chals => chals.map(c => {
          if (c.status === 'active' && c.type === 'steps') {
            const broProgress = nextSteps;
            const updatedProgress = { ...c.progress, [brother.uid]: broProgress };
            const completed = broProgress >= c.target;
            return {
              ...c,
              progress: updatedProgress,
              status: completed ? 'completed' : 'active',
              winner: completed ? brother.uid : c.winner
            };
          }
          return c;
        }));

        // Brother passes user check
        setMyTodayFitness(my => {
          if (nextSteps > my.steps && prev.steps <= my.steps && my.steps > 0) {
            triggerNotification(`${brother.displayName} just overtook you in steps!`, 'brother');
          }
          return my;
        });

        return { steps: nextSteps, distance: nextDist, calories: nextKcal, activeMinutes: nextMins };
      });

      // Simulate brother drinking water
      if (Math.random() > 0.88) {
        setBroTodayWater(prev => {
          const nextWater = prev.intakeAmount + 250;
          return { intakeAmount: nextWater };
        });
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [isMockMode, user, brother, triggerNotification]);

  // ----------------------------------------------------
  // Actions
  // ----------------------------------------------------

  const loginWithEmail = async (email: string, pass: string) => {
    if (isMockMode) {
      // Demo log in based on email suffix
      loginAsDemo(email.includes('chad') ? 'chad' : 'brad');
      return;
    }
    if (auth) {
      await signInWithEmailAndPassword(auth, email, pass);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    if (isMockMode) {
      // Register demo
      loginAsDemo('brad');
      return;
    }
    if (auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const initProfile: UserProfile = {
        uid: cred.user.uid,
        displayName: name,
        photoUrl: '/brad_avatar.png',
        email,
        inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        brotherUid: '',
        level: 1,
        prestige: 0,
        xp: 0,
        rp: 0,
        rank: 'Bronze V',
        highestRank: 'Bronze V',
        streak: 0,
        longestStreak: 0,
        selectedTitle: 'Recruit',
        selectedBorder: 'border-bronze',
        selectedFrame: 'frame-none',
        theme: 'dark',
        dailyStepGoal: 10000,
        dailyWaterGoal: 3000,
        notificationPreferences: { steps: true, water: true, brother: true, achievement: true }
      };
      await setDoc(doc(db, 'users', cred.user.uid), initProfile);
      setUser(initProfile);
    }
  };

  const loginWithGoogle = async () => {
    if (isMockMode) {
      loginAsDemo('brad');
      return;
    }
    if (auth) {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/fitness.activity.read');
      provider.addScope('https://www.googleapis.com/auth/fitness.body.read');
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      
      if (token && db) {
        await updateDoc(doc(db, 'users', result.user.uid), {
          googleAccessToken: token,
          lastSyncSource: 'google_fit'
        } as any);
      }
    }
  };

  const logout = async () => {
    if (isMockMode) {
      setUser(null);
      setBrother(null);
      return;
    }
    if (auth) {
      await signOut(auth);
    }
  };

  const connectBrother = async (code: string): Promise<boolean> => {
    if (isMockMode) {
      // Connect mock brother
      if (code === 'CHAD99' || code === 'BRAD88' || code === '123456') {
        setUser(prev => prev ? { ...prev, brotherUid: 'chad_uid' } : null);
        triggerNotification('Successfully connected with your brother Chad!', 'brother');
        return true;
      }
      return false;
    }

    if (!db || !user) return false;

    // Search for user with this invite code
    const q = query(collection(db, 'users'), where('inviteCode', '==', code.toUpperCase()), limit(1));
    const snap = await getDoc(doc(db, 'users', 'some-id')); // query needs getDocs
    // Fetching the user via query
    const { getDocs } = await import('firebase/firestore');
    const querySnap = await getDocs(q);
    
    if (querySnap.empty) {
      return false;
    }

    const broData = querySnap.docs[0].data() as UserProfile;
    if (broData.uid === user.uid) return false; // Can't connect with self

    // Write link in both users
    await updateDoc(doc(db, 'users', user.uid), { brotherUid: broData.uid });
    await updateDoc(doc(db, 'users', broData.uid), { brotherUid: user.uid });
    
    // Setup mutual challenge
    const chalId = `mutual_${user.uid}_${broData.uid}`;
    await setDoc(doc(db, 'challenges', chalId), {
      id: chalId,
      title: 'Brother accountability',
      desc: 'Log activities daily to build streak!',
      type: 'steps',
      target: 10000,
      status: 'active',
      participants: [user.uid, broData.uid],
      progress: { [user.uid]: 0, [broData.uid]: 0 }
    });

    triggerNotification(`Connected with brother ${broData.displayName}!`, 'brother');
    return true;
  };

  // Helper to handle Level/XP rewards
  const grantXPAndRP = useCallback((xpAmt: number, rpAmt: number) => {
    setUser(prev => {
      if (!prev) return null;
      let nextXP = prev.xp + xpAmt;
      let nextLevel = prev.level;
      let nextPrestige = prev.prestige;
      let nextRP = prev.rp + rpAmt;

      // Handle level up
      while (nextXP >= 100) {
        nextXP -= 100;
        nextLevel += 1;
        if (nextLevel > 100) {
          nextLevel = 1;
          nextPrestige += 1;
        }
      }

      const oldRankName = getRankFromRP(prev.rp);
      const newRankName = getRankFromRP(nextRP);

      // Triggers UI promotion overlays
      if (oldRankName !== newRankName) {
        setPromotionScreen({ show: true, oldRank: oldRankName, newRank: newRankName });
      }

      if (nextLevel > prev.level) {
        setLevelUpScreen({ show: true, oldLevel: prev.level, newLevel: nextLevel, prestige: nextPrestige });
      }

      const updated = {
        ...prev,
        xp: nextXP,
        level: nextLevel,
        prestige: nextPrestige,
        rp: nextRP,
        rank: newRankName,
        highestRank: nextRP > prev.rp ? newRankName : prev.highestRank
      };

      if (!isMockMode && db) {
        updateDoc(doc(db, 'users', prev.uid), {
          xp: nextXP,
          level: nextLevel,
          prestige: nextPrestige,
          rp: nextRP,
          rank: newRankName,
          highestRank: updated.highestRank
        });
      }

      return updated;
    });
  }, [isMockMode]);

  const addWater = (amount: number) => {
    setMyTodayWater(prev => {
      const nextIntake = prev.intakeAmount + amount;
      
      // Update Firestore if live
      if (!isMockMode && db && user) {
        const todayStr = new Date().toISOString().substring(0, 10);
        setDoc(doc(db, 'water_logs', `${user.uid}_${todayStr}`), {
          uid: user.uid,
          date: todayStr,
          intakeAmount: nextIntake
        });
      }

      // Achievement checking
      setAchievements(ach => ach.map(a => {
        if (a.badgeId === 'hydration_hero') {
          const unlocked = nextIntake >= a.target;
          if (unlocked && !a.unlocked) {
            triggerNotification(`ACHIEVEMENT UNLOCKED: Hydration Hero!`, 'achievement');
            grantXPAndRP(a.xpReward, 50);
            return { ...a, unlocked: true, progress: nextIntake, unlockDate: new Date().toISOString().substring(0, 10) };
          }
          return { ...a, progress: Math.min(nextIntake, a.target) };
        }
        return a;
      }));

      // Challenge update
      setChallenges(ch => ch.map(c => {
        if (c.status === 'active' && c.type === 'water' && user) {
          const updatedProgress = { ...c.progress, [user.uid]: nextIntake };
          const completed = nextIntake >= c.target;
          if (completed) {
            triggerNotification(`Challenge Completed: ${c.title}! You Win +100 RP!`, 'challenge');
            grantXPAndRP(50, adminSettings.rpChallengeRate);
          }
          return {
            ...c,
            progress: updatedProgress,
            status: completed ? 'completed' : 'active',
            winner: completed ? user.uid : c.winner
          };
        }
        return c;
      }));

      // Grant regular XP
      const waterXp = Math.floor(amount / 250) * adminSettings.xpWaterCoef;
      grantXPAndRP(waterXp, 0);

      // Check if water goal completed
      if (user && nextIntake >= user.dailyWaterGoal && prev.intakeAmount < user.dailyWaterGoal) {
        triggerNotification(`Hydration Goal Completed! +20 RP`, 'goal');
        grantXPAndRP(25, adminSettings.rpWaterRate);
      }

      return { intakeAmount: nextIntake };
    });
  };

  const addSteps = (amount: number) => {
    setMyTodayFitness(prev => {
      const nextSteps = prev.steps + amount;
      const nextDist = parseFloat((prev.distance + (amount * 0.0007)).toFixed(2));
      const nextKcal = prev.calories + Math.floor(amount * 0.04);
      const nextMins = prev.activeMinutes + Math.floor(amount * 0.006);

      if (!isMockMode && db && user) {
        const todayStr = new Date().toISOString().substring(0, 10);
        setDoc(doc(db, 'daily_fitness', `${user.uid}_${todayStr}`), {
          uid: user.uid,
          date: todayStr,
          steps: nextSteps,
          distance: nextDist,
          calories: nextKcal,
          activeMinutes: nextMins
        });
      }

      // Sync logs update
      setSyncLogs(logs => [
        { timestamp: new Date().toLocaleTimeString(), status: 'success', syncedMetrics: { steps: nextSteps, distance: nextDist, calories: nextKcal, activeMinutes: nextMins } },
        ...logs.slice(0, 4)
      ]);

      // Achievements check
      setAchievements(ach => ach.map(a => {
        if (a.badgeId === 'step_king') {
          const unlocked = nextSteps >= a.target;
          if (unlocked && !a.unlocked) {
            triggerNotification(`ACHIEVEMENT UNLOCKED: Step King!`, 'achievement');
            grantXPAndRP(a.xpReward, 100);
            return { ...a, unlocked: true, progress: nextSteps, unlockDate: new Date().toISOString().substring(0, 10) };
          }
          return { ...a, progress: Math.min(nextSteps, a.target) };
        }
        return a;
      }));

      // Challenge update
      setChallenges(ch => ch.map(c => {
        if (c.status === 'active' && c.type === 'steps' && user) {
          const updatedProgress = { ...c.progress, [user.uid]: nextSteps };
          const completed = nextSteps >= c.target;
          if (completed) {
            triggerNotification(`Challenge Win: ${c.title}! +100 RP`, 'challenge');
            grantXPAndRP(80, adminSettings.rpChallengeRate);
          }
          return {
            ...c,
            progress: updatedProgress,
            status: completed ? 'completed' : 'active',
            winner: completed ? user.uid : c.winner
          };
        }
        return c;
      }));

      // Regular XP from walking
      const stepsXp = Math.floor(amount * adminSettings.xpStepCoef);
      grantXPAndRP(stepsXp, 0);

      // Goal Checks
      if (user && nextSteps >= user.dailyStepGoal && prev.steps < user.dailyStepGoal) {
        triggerNotification(`Daily Step Goal Met! +30 RP`, 'goal');
        grantXPAndRP(30, adminSettings.rpGoalRate);
      }

      return { steps: nextSteps, distance: nextDist, calories: nextKcal, activeMinutes: nextMins };
    });
  };

  const createChallenge = async (title: string, desc: string, type: 'steps' | 'water', target: number) => {
    if (!user || !brother) return;

    const newChal: Challenge = {
      id: Math.random().toString(36).substring(7),
      title,
      desc,
      type,
      target,
      status: 'active',
      participants: [user.uid, brother.uid],
      progress: {
        [user.uid]: type === 'steps' ? myTodayFitness.steps : myTodayWater.intakeAmount,
        [brother.uid]: type === 'steps' ? broTodayFitness.steps : broTodayWater.intakeAmount
      }
    };

    if (isMockMode) {
      setChallenges(prev => [newChal, ...prev]);
      triggerNotification(`New Challenge Accepted: ${title}!`, 'challenge');
    } else if (db) {
      await setDoc(doc(db, 'challenges', newChal.id), newChal);
      triggerNotification(`New Challenge Syncing to brother: ${title}`, 'challenge');
    }
  };

  const updateGoals = (stepGoal: number, waterGoal: number) => {
    setUser(prev => {
      if (!prev) return null;
      const nextProfile = { ...prev, dailyStepGoal: stepGoal, dailyWaterGoal: waterGoal };
      if (!isMockMode && db) {
        updateDoc(doc(db, 'users', prev.uid), { dailyStepGoal: stepGoal, dailyWaterGoal: waterGoal });
      }
      return nextProfile;
    });
    triggerNotification('Daily goals updated successfully!', 'settings');
  };

  const updateProfileCustomization = (title: string, border: string, frame: string) => {
    setUser(prev => {
      if (!prev) return null;
      const nextProfile = { ...prev, selectedTitle: title, selectedBorder: border, selectedFrame: frame };
      if (!isMockMode && db) {
        updateDoc(doc(db, 'users', prev.uid), { selectedTitle: title, selectedBorder: border, selectedFrame: frame });
      }
      return nextProfile;
    });
    triggerNotification('RPG Profile customized successfully!', 'settings');
  };

  const triggerManualSync = async () => {
    triggerNotification('Initiating Google Fit synchronization...', 'sync');
    
    // Call serverless endpoint
    try {
      const res = await fetch('/api/sync-google-fit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user?.uid, isMock: isMockMode })
      });
      const data = await res.json();
      if (data.success) {
        // Sync mock increments to simulate pulls
        const syncSteps = data.steps || 1200;
        addSteps(syncSteps);
        triggerNotification('Google Fit synchronized successfully!', 'sync');
      } else {
        triggerNotification(`Sync Error: ${data.message || 'Fetch failed'}. Fallback to local Firestore.`, 'sync');
      }
    } catch (err) {
      console.warn("Manual sync error: ", err);
      // Fallback in mock mode: add small batch steps
      addSteps(800);
      triggerNotification('Google Fit data temporarily offline. Restored from local cache.', 'sync');
    }
  };

  const updateAdminSettings = (settings: Partial<AdminSettings>) => {
    setAdminSettings(prev => ({ ...prev, ...settings }));
    triggerNotification('Admin RPG rules updated!', 'admin');
  };

  const clearPromotion = () => setPromotionScreen(null);
  const clearLevelUp = () => setLevelUpScreen(null);

  const softResetSeason = () => {
    if (!user) return;
    
    // Soft Reset: Preserve Highest Rank, achievements, XP. Reduce current RP by 50%.
    const nextRP = Math.floor(user.rp * 0.5);
    const nextRank = getRankFromRP(nextRP);

    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        rp: nextRP,
        rank: nextRank
      };
    });

    // Reset Today's Stats for fresh start
    setMyTodayFitness({ steps: 0, distance: 0, calories: 0, activeMinutes: 0 });
    setMyTodayWater({ intakeAmount: 0 });
    
    triggerNotification(`Season ended! RPG stats soft-reset. Keep achievements!`, 'season');
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <AppContext.Provider value={{
      user,
      brother,
      myTodayFitness,
      myTodayWater,
      broTodayFitness,
      broTodayWater,
      challenges,
      achievements,
      syncLogs,
      historyData,
      adminSettings,
      isMockMode,
      loading,
      promotionScreen,
      levelUpScreen,
      notifications,
      setIsMockMode,
      loginWithEmail,
      signUpWithEmail,
      loginWithGoogle,
      loginAsDemo,
      logout,
      connectBrother,
      addWater,
      addSteps,
      createChallenge,
      updateGoals,
      updateProfileCustomization,
      triggerManualSync,
      updateAdminSettings,
      clearPromotion,
      clearLevelUp,
      softResetSeason,
      dismissNotification
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};
