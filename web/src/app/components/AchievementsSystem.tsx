'use client';

import React, { useState } from 'react';
import { useApp, Achievement } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Share2, Calendar, CheckCircle2, Lock, Sparkles } from 'lucide-react';

export default function AchievementsSystem() {
  const { achievements } = useApp();
  const [activeFilter, setActiveFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [toastMessage, setToastMessage] = useState('');

  const filteredAchievements = achievements.filter(a => {
    if (activeFilter === 'unlocked') return a.unlocked;
    if (activeFilter === 'locked') return !a.unlocked;
    return true;
  });

  const handleShare = (ach: Achievement) => {
    const text = `🏆 I unlocked the "${ach.name}" (${ach.rarity}) achievement on BroFit! ${ach.desc} +${ach.xpReward} XP. Join the accountability RPG!`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setToastMessage(`Copied share card for "${ach.name}"!`);
      setTimeout(() => setToastMessage(''), 3000);
    } else {
      alert(text);
    }
  };

  const getRarityStyles = (rarity: string) => {
    switch (rarity) {
      case 'Common': return 'bg-slate-500/10 border-slate-500/20 text-slate-500 dark:text-slate-400';
      case 'Rare': return 'bg-sky-500/10 border-sky-500/20 text-sky-500';
      case 'Epic': return 'bg-purple-500/10 border-purple-500/20 text-purple-500';
      case 'Legendary': return 'bg-amber-500/10 border-amber-500/20 text-amber-500';
      case 'Mythic': return 'bg-rose-500/10 border-rose-500/20 text-rose-500';
      case 'Immortal': return 'bg-gradient-to-r from-yellow-500/20 to-teal-500/20 border-yellow-500/30 text-teal-400';
      default: return 'bg-slate-500/10 border-slate-500/20 text-slate-500';
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#1e1e1e] dark:bg-white text-white dark:text-black px-6 py-3 rounded-2xl shadow-xl font-bold text-sm border border-slate-700/50 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-teal-500" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Award className="text-teal-500 w-5 h-5 shrink-0" />
          <span>RPG Achievements System</span>
        </h3>
        
        <div className="flex bg-slate-100 dark:bg-[#121212] p-1 rounded-xl">
          {(['all', 'unlocked', 'locked'] as const).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${activeFilter === f ? 'bg-white dark:bg-[#1e1e1e] text-teal-500 shadow-sm' : 'text-slate-400 hover:text-slate-500'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredAchievements.map(a => (
          <motion.div
            key={a.id}
            layout
            className={`p-5 rounded-3xl border bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border-[#e4e7eb] dark:border-[#2d2d2d] flex flex-col justify-between space-y-4 shadow-sm relative ${a.unlocked ? 'border-teal-500/20' : 'opacity-85'}`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-2xl bg-slate-100 dark:bg-[#121212] shrink-0 border relative ${a.unlocked ? 'border-teal-500/20 text-teal-500' : 'text-slate-400'}`}>
                <Award className="w-8 h-8" />
                {a.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 bg-white dark:bg-[#1e1e1e] rounded-full absolute -top-1 -right-1" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400 bg-white dark:bg-[#1e1e1e] rounded-full absolute -top-1 -right-1" />
                )}
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate">{a.name}</h4>
                  <span className={`px-2 py-0.5 text-[9px] font-black rounded border shrink-0 uppercase tracking-widest ${getRarityStyles(a.rarity)}`}>
                    {a.rarity}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-400 leading-relaxed">{a.desc}</p>
                <div className="text-[10px] font-black text-teal-500 uppercase tracking-wider mt-1">
                  +{a.xpReward} XP Reward
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span>Progress: {a.progress.toLocaleString()} / {a.target.toLocaleString()}</span>
                <span>{((a.progress / a.target) * 100).toFixed(0)}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-[#121212] rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${a.unlocked ? 'bg-teal-500' : 'bg-slate-400'}`}
                  style={{ width: `${Math.min((a.progress / a.target) * 100, 100)}%` }}
                />
              </div>
            </div>

            {a.unlocked && (
              <div className="pt-3 border-t border-[#e4e7eb] dark:border-[#2d2d2d] flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Unlocked {a.unlockDate}</span>
                </span>
                
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleShare(a)}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#121212] dark:hover:bg-[#2d2d2d] text-slate-600 dark:text-slate-300 rounded-lg cursor-pointer flex items-center gap-1 transition-all"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </motion.button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
