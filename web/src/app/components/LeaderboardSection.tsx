'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, Flame, Footprints, Droplet, Star, Shield } from 'lucide-react';

export default function LeaderboardSection() {
  const { user, brother, myTodayFitness, broTodayFitness, myTodayWater, broTodayWater } = useApp();
  const [activeTab, setActiveTab] = useState<'steps' | 'water' | 'xp'>('steps');
  const [timeFilter, setTimeFilter] = useState<'today' | 'weekly' | 'monthly'>('today');

  const competitors = useMemo(() => {
    if (!user) return [];

    const myVal = activeTab === 'steps' 
      ? myTodayFitness.steps 
      : activeTab === 'water' 
      ? myTodayWater.intakeAmount 
      : user.xp + (user.level * 100);

    const broVal = brother 
      ? (activeTab === 'steps' 
        ? broTodayFitness.steps 
        : activeTab === 'water' 
        ? broTodayWater.intakeAmount 
        : brother.xp + (brother.level * 100))
      : 0;

    // Base competitors
    const list = [
      { uid: user.uid, name: 'Brad (You)', val: myVal, rank: user.rank, border: user.selectedBorder || 'border-teal-500', isMe: true },
    ];

    if (brother) {
      list.push({ uid: brother.uid, name: brother.displayName, val: broVal, rank: brother.rank, border: brother.selectedBorder || 'border-orange-500', isMe: false });
    }

    // Mock global players to populate ranking list and feel competitive
    const multipliers = timeFilter === 'weekly' ? 7 : timeFilter === 'monthly' ? 30 : 1;
    const globalPlayers = [
      { uid: 'g1', name: 'Gains Lord', val: activeTab === 'steps' ? 14200 * multipliers : activeTab === 'water' ? 4250 * multipliers : 1800, rank: 'Legend', border: 'border-gold', isMe: false },
      { uid: 'g2', name: 'Flex Bro', val: activeTab === 'steps' ? 9800 * multipliers : activeTab === 'water' ? 3000 * multipliers : 1550, rank: 'Platinum I', border: 'border-teal-400', isMe: false },
      { uid: 'g3', name: 'Cardio Bunny', val: activeTab === 'steps' ? 11500 * multipliers : activeTab === 'water' ? 2500 * multipliers : 1200, rank: 'Diamond V', border: 'border-sky-400', isMe: false }
    ];

    // Scale values for user and brother for weekly/monthly filters
    const scalePlayer = (p: typeof list[0]) => {
      let finalVal = p.val;
      if (timeFilter === 'weekly') finalVal = Math.floor(p.val * 5.8);
      if (timeFilter === 'monthly') finalVal = Math.floor(p.val * 24.5);
      return { ...p, val: finalVal };
    };

    const finalCombined = [...list.map(scalePlayer), ...globalPlayers];

    // Sort descending by value
    return finalCombined.sort((a, b) => b.val - a.val);

  }, [user, brother, myTodayFitness, broTodayFitness, myTodayWater, broTodayWater, activeTab, timeFilter]);

  if (!user) return null;

  return (
    <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Trophy className="text-amber-500 w-5 h-5 shrink-0" />
          <span>RPG Leaderboard Standings</span>
        </h3>

        {/* Filters */}
        <div className="flex gap-2">
          <div className="flex bg-slate-100 dark:bg-[#121212] p-1 rounded-xl">
            {(['steps', 'water', 'xp'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${activeTab === tab ? 'bg-white dark:bg-[#1e1e1e] text-teal-500 shadow-sm' : 'text-slate-400 hover:text-slate-50 font-medium'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-100 dark:bg-[#121212] p-1 rounded-xl">
            {(['today', 'weekly', 'monthly'] as const).map(f => (
              <button
                key={f}
                onClick={() => setTimeFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${timeFilter === f ? 'bg-white dark:bg-[#1e1e1e] text-teal-500 shadow-sm' : 'text-slate-400 hover:text-slate-50 font-medium'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Competitors List */}
      <div className="space-y-3">
        {competitors.map((player, idx) => {
          const isGold = idx === 0;
          const isSilver = idx === 1;
          const isBronze = idx === 2;

          return (
            <div
              key={player.uid}
              className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                player.isMe 
                  ? 'bg-teal-500/10 border-teal-500/30' 
                  : 'bg-white/40 dark:bg-[#1e1e1e]/40 border-[#e4e7eb] dark:border-[#2d2d2d]'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Ranking Position Badge */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                  isGold 
                    ? 'bg-yellow-400 text-amber-900 shadow-sm' 
                    : isSilver 
                    ? 'bg-slate-300 text-slate-800' 
                    : isBronze 
                    ? 'bg-amber-600 text-amber-50' 
                    : 'bg-slate-100 dark:bg-[#121212] text-slate-400'
                }`}>
                  {idx + 1}
                </div>

                {/* Avatar and name */}
                <div>
                  <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <span>{player.name}</span>
                    {player.isMe && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-500 text-white font-bold uppercase tracking-wider">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5">
                    <Shield className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{player.rank}</span>
                  </div>
                </div>
              </div>

              {/* Aggregated values display */}
              <div className="text-right">
                <div className="font-black text-slate-800 dark:text-slate-100 text-sm">
                  {player.val.toLocaleString()}
                </div>
                <div className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">
                  {activeTab === 'steps' ? 'Steps' : activeTab === 'water' ? 'ml' : 'RPG XP'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
