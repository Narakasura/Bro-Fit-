'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sparkles, TrendingUp, Award, Flame, ChevronRight } from 'lucide-react';

export default function RankSystem() {
  const { 
    user, 
    promotionScreen, 
    levelUpScreen, 
    clearPromotion, 
    clearLevelUp 
  } = useApp();

  if (!user) return null;

  // Calculate stats for next rank tier
  const getNextRankTarget = (rp: number) => {
    const tiers = [
      { name: "Bronze", limit: 500 },
      { name: "Silver", limit: 1000 },
      { name: "Gold", limit: 1500 },
      { name: "Platinum", limit: 2000 },
      { name: "Diamond", limit: 2500 },
      { name: "Master", limit: 3000 },
      { name: "Grandmaster", limit: 3500 },
      { name: "Heroic", limit: 4000 },
      { name: "Mythic", limit: 5000 }
    ];

    for (const t of tiers) {
      if (rp < t.limit) {
        const base = t.limit - 500;
        const needed = t.limit - rp;
        const pct = ((rp - base) / 500) * 100;
        return { next: t.name, needed, pct, nextLimit: t.limit };
      }
    }
    return { next: "Legend", needed: 0, pct: 100, nextLimit: 10000 };
  };

  const rankInfo = getNextRankTarget(user.rp);

  // SVG Renderers for Rank Badges
  const renderRankBadge = (rank: string) => {
    const baseRank = rank.split(' ')[0] || 'Bronze';
    let badgeColor = 'from-amber-700 to-amber-900'; // Bronze
    
    if (baseRank === 'Silver') badgeColor = 'from-slate-400 to-slate-600';
    else if (baseRank === 'Gold') badgeColor = 'from-yellow-400 to-amber-600';
    else if (baseRank === 'Platinum') badgeColor = 'from-teal-400 to-emerald-600';
    else if (baseRank === 'Diamond') badgeColor = 'from-sky-400 to-indigo-600';
    else if (baseRank === 'Master') badgeColor = 'from-purple-500 to-indigo-800';
    else if (baseRank === 'Grandmaster') badgeColor = 'from-violet-600 to-fuchsia-900';
    else if (baseRank === 'Heroic') badgeColor = 'from-rose-500 to-red-800';
    else if (baseRank === 'Mythic') badgeColor = 'from-fuchsia-500 to-rose-700';
    else if (baseRank === 'Legend') badgeColor = 'from-yellow-300 via-teal-400 to-orange-500';

    return (
      <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${badgeColor} flex items-center justify-center shadow-lg relative overflow-hidden group`}>
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <Shield className="w-12 h-12 text-white drop-shadow-md animate-pulse" />
        <span className="absolute bottom-2 text-[10px] font-black tracking-widest text-white/90 drop-shadow-sm uppercase">
          {rank}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* HUD Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Badge info */}
        <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          {renderRankBadge(user.rank)}
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-4">{user.rank}</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Current Ranking Tier</p>
        </div>

        {/* Center: Rank Progress */}
        <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 md:col-span-2 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">RP Rank Progression</span>
              <span className="text-sm font-black text-slate-700 dark:text-slate-200">{user.rp} RP</span>
            </div>
            
            <div className="relative h-4 w-full bg-slate-100 dark:bg-[#121212] rounded-full overflow-hidden mt-2">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${rankInfo.pct}%` }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-teal-400 via-emerald-400 to-teal-500"
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>Next major tier: <strong className="text-slate-600 dark:text-slate-200">{rankInfo.next}</strong></span>
            {user.rp < 5000 ? (
              <span>{rankInfo.needed} RP needed</span>
            ) : (
              <span>Max tier reached!</span>
            )}
          </div>

          <div className="pt-4 border-t border-[#e4e7eb] dark:border-[#2d2d2d] grid grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Streak Bonus</div>
              <div className="text-lg font-black text-amber-500 flex items-center gap-1 mt-0.5">
                <Flame className="w-5 h-5 fill-amber-500 text-amber-500 shrink-0" />
                <span>{user.streak} Days active</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">RPG Player Level</div>
              <div className="text-lg font-black text-teal-500 flex items-center gap-1 mt-0.5">
                <Sparkles className="w-5 h-5 text-teal-500 shrink-0" />
                <span>Level {user.level} {user.prestige > 0 && `(Prestige ${user.prestige})`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ranks Ladder Documentation */}
      <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-4">
        <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Award className="text-teal-500 w-5 h-5 shrink-0" />
          <span>RPG Rank Ladder Requirements</span>
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 text-center">
          {[
            { name: "Bronze V-I", rp: "0 - 499" },
            { name: "Silver V-I", rp: "500 - 999" },
            { name: "Gold V-I", rp: "1000 - 1499" },
            { name: "Platinum V-I", rp: "1500 - 1999" },
            { name: "Diamond V-I", rp: "2000 - 2499" },
            { name: "Master V-I", rp: "2500 - 2999" },
            { name: "Grandmaster V-I", rp: "3000 - 3499" },
            { name: "Heroic V-I", rp: "3500 - 3999" },
            { name: "Mythic V-I", rp: "4000 - 4999" },
            { name: "Legend", rp: "5000+" }
          ].map(l => (
            <div key={l.name} className={`p-3 rounded-2xl border text-xs ${user.rank.startsWith(l.name.split(' ')[0]) ? 'bg-teal-500/10 border-teal-500/20 text-teal-500' : 'bg-slate-50/50 dark:bg-[#121212]/50 border-[#e4e7eb] dark:border-[#2d2d2d] text-slate-500'}`}>
              <div className="font-extrabold truncate">{l.name}</div>
              <div className="font-semibold text-[10px] text-slate-400 mt-0.5">{l.rp} RP</div>
            </div>
          ))}
        </div>
      </div>

      {/* 1. Fullscreen Promotion Overlay */}
      <AnimatePresence>
        {promotionScreen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="w-full max-w-md bg-gradient-to-b from-[#1e1e1e] to-[#121212] border border-teal-500/30 rounded-[36px] p-8 text-center shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.15),transparent)]"></div>
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="inline-flex p-3 bg-teal-500/10 text-teal-500 rounded-3xl mb-6">
                  <Sparkles className="w-12 h-12 animate-spin" />
                </div>
                
                <h2 className="text-3xl font-black text-white tracking-tight uppercase">Rank Promoted!</h2>
                <p className="text-slate-400 text-sm mt-2">Your fitness efforts have climbed the RPG ladder.</p>
                
                <div className="flex items-center justify-center gap-6 my-8">
                  <div className="text-slate-500 font-bold text-xs uppercase">
                    <div>Before</div>
                    <div className="text-white mt-1 line-through">{promotionScreen.oldRank}</div>
                  </div>
                  <ChevronRight className="w-6 h-6 text-teal-500 shrink-0" />
                  <div className="text-teal-400 font-extrabold text-lg uppercase bg-teal-500/10 px-4 py-2 border border-teal-500/20 rounded-2xl">
                    {promotionScreen.newRank}
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={clearPromotion}
                  className="w-full py-4 bg-teal-500 text-white font-bold rounded-2xl shadow-lg shadow-teal-500/20 cursor-pointer hover:bg-teal-600 transition-all uppercase tracking-wide text-sm"
                >
                  Acquire Rank Reward
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Fullscreen Level Up Overlay */}
      <AnimatePresence>
        {levelUpScreen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="w-full max-w-md bg-gradient-to-b from-[#1e1e1e] to-[#121212] border border-emerald-500/30 rounded-[36px] p-8 text-center shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.15),transparent)]"></div>
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-500 rounded-3xl mb-6">
                  <TrendingUp className="w-12 h-12 animate-bounce" />
                </div>
                
                <h2 className="text-3xl font-black text-white tracking-tight uppercase">Level Up!</h2>
                <p className="text-slate-400 text-sm mt-2">You climbed to a new level tier!</p>
                
                <div className="my-8 text-5xl font-black text-emerald-400 flex items-center justify-center gap-3">
                  <span>Level {levelUpScreen.newLevel}</span>
                  {levelUpScreen.prestige > 0 && (
                    <span className="text-sm bg-emerald-500/20 text-emerald-400 px-3 py-1 border border-emerald-500/30 rounded-lg">
                      Prestige {levelUpScreen.prestige}
                    </span>
                  )}
                </div>

                <div className="text-xs font-semibold text-slate-500 mb-6">
                  RPG customizers, avatar frames, titles, and borders have been unlocked in your customizer shop!
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={clearLevelUp}
                  className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 cursor-pointer hover:bg-emerald-600 transition-all uppercase tracking-wide text-sm"
                >
                  Claim Unlocks
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
