'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Shield, Settings, Sliders, RefreshCw, Layers, AlertCircle, Database } from 'lucide-react';

export default function AdminPanel() {
  const { 
    user, 
    brother, 
    adminSettings, 
    updateAdminSettings, 
    softResetSeason, 
    isMockMode, 
    setIsMockMode 
  } = useApp();

  const [stepRate, setStepRate] = useState(adminSettings.rpStepRate.toString());
  const [goalRate, setGoalRate] = useState(adminSettings.rpGoalRate.toString());
  const [waterRate, setWaterRate] = useState(adminSettings.rpWaterRate.toString());
  const [challengeRate, setChallengeRate] = useState(adminSettings.rpChallengeRate.toString());

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminSettings({
      rpStepRate: parseInt(stepRate) || 50,
      rpGoalRate: parseInt(goalRate) || 30,
      rpWaterRate: parseInt(waterRate) || 20,
      rpChallengeRate: parseInt(challengeRate) || 100,
    });
  };

  if (!user) return null;

  return (
    <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-8">
      
      {/* Header */}
      <div className="border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4 flex items-center justify-between">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Shield className="text-teal-500 w-5 h-5 shrink-0" />
          <span>Admin RPG Rules Controller</span>
        </h3>
        <span className="text-xs font-black text-slate-400">System Config</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Rules coefficients form */}
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-teal-500 shrink-0" />
            <span>Configure RP Rates</span>
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">10k Steps Reward (RP)</label>
              <input
                type="number"
                value={stepRate}
                onChange={e => setStepRate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-sm font-bold outline-none text-slate-800 dark:text-slate-100 focus:border-teal-500 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Step Goal Met (RP)</label>
              <input
                type="number"
                value={goalRate}
                onChange={e => setGoalRate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-sm font-bold outline-none text-slate-800 dark:text-slate-100 focus:border-teal-500 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Water Goal Met (RP)</label>
              <input
                type="number"
                value={waterRate}
                onChange={e => setWaterRate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-sm font-bold outline-none text-slate-800 dark:text-slate-100 focus:border-teal-500 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Challenge Win (RP)</label>
              <input
                type="number"
                value={challengeRate}
                onChange={e => setChallengeRate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-sm font-bold outline-none text-slate-800 dark:text-slate-100 focus:border-teal-500 transition-all"
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="px-5 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold text-sm rounded-2xl shadow-md cursor-pointer transition-all w-full"
          >
            Save RPG Rules
          </motion.button>
        </form>

        {/* Database & Season controls */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-teal-500 shrink-0" />
              <span>Season Control resets</span>
            </h4>
            
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-amber-600 dark:text-amber-400">
                <span className="font-extrabold">Warning:</span> Soft Season reset will reduce current RP by 50%, reset today&apos;s stats but preserve highest rank badge and unlocked achievements.
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={softResetSeason}
              className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-2xl shadow-md cursor-pointer transition-all w-full flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>Trigger Soft Reset Season</span>
            </motion.button>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest flex items-center gap-1.5">
              <Database className="w-4 h-4 text-teal-500 shrink-0" />
              <span>Environment Toggles</span>
            </h4>

            <div className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-[#121212]/50 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-2xl">
              <div>
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Live Firebase State</div>
                <div className="text-[10px] text-slate-400 font-bold mt-0.5">
                  {isMockMode ? 'Using Local Browser Memory (Mock)' : 'Connected to Firestore Cloud'}
                </div>
              </div>
              
              <button
                onClick={() => setIsMockMode(!isMockMode)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                  isMockMode 
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                }`}
              >
                {isMockMode ? 'Mocking ON' : 'Firebase LIVE'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Connection logs details */}
      <div className="pt-6 border-t border-[#e4e7eb] dark:border-[#2d2d2d] space-y-4">
        <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">Linked profiles info</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
          <div className="p-4 bg-slate-50/50 dark:bg-[#121212]/50 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-2xl space-y-2">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Your Client Info</div>
            <div>UID: <span className="text-slate-500 font-mono">{user.uid}</span></div>
            <div>DisplayName: <span className="text-slate-500">{user.displayName}</span></div>
            <div>Invite Code: <span className="text-slate-500 font-mono">{user.inviteCode}</span></div>
            <div>Linked Brother UID: <span className="text-slate-500 font-mono">{user.brotherUid || 'None'}</span></div>
          </div>

          {brother && (
            <div className="p-4 bg-slate-50/50 dark:bg-[#121212]/50 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-2xl space-y-2">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Connected Brother Info</div>
              <div>UID: <span className="text-slate-500 font-mono">{brother.uid}</span></div>
              <div>DisplayName: <span className="text-slate-500">{brother.displayName}</span></div>
              <div>Invite Code: <span className="text-slate-500 font-mono">{brother.inviteCode}</span></div>
              <div>Linked Brother UID: <span className="text-slate-500 font-mono">{brother.brotherUid || 'None'}</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
