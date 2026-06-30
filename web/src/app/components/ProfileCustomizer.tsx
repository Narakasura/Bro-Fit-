'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Sparkles, User, Shield, Compass, Lock } from 'lucide-react';

export default function ProfileCustomizer() {
  const { user, updateProfileCustomization } = useApp();

  if (!user) return null;

  // Unlocks definitions
  const titles = [
    { id: 'Fit Recruit', req: 1, reqPrestige: 0 },
    { id: 'Daily Walker', req: 5, reqPrestige: 0 },
    { id: 'Hydration Deity', req: 10, reqPrestige: 0 },
    { id: 'Gains Disciple', req: 15, reqPrestige: 0 },
    { id: 'Accountability Titan', req: 1, reqPrestige: 1 },
  ];

  const borders = [
    { id: 'border-bronze', name: 'Bronze Border', req: 1, reqPrestige: 0, color: 'border-amber-700' },
    { id: 'border-silver', name: 'Silver Border', req: 10, reqPrestige: 0, color: 'border-slate-400' },
    { id: 'border-gold', name: 'Gold Border', req: 20, reqPrestige: 0, color: 'border-yellow-400' },
    { id: 'border-neon', name: 'Neon Glow', req: 50, reqPrestige: 0, color: 'border-teal-400 shadow-[0_0_10px_#14b8a6]' },
    { id: 'border-lava', name: 'Lava Aura', req: 1, reqPrestige: 1, color: 'border-orange-500 shadow-[0_0_12px_#f97316]' },
  ];

  const frames = [
    { id: 'frame-none', name: 'No Frame', req: 1, reqPrestige: 0, css: '' },
    { id: 'frame-neon', name: 'Neon Matrix', req: 10, reqPrestige: 0, css: 'ring-4 ring-teal-500/30' },
    { id: 'frame-cyber', name: 'Cyber Grid', req: 30, reqPrestige: 0, css: 'ring-4 ring-sky-500/40 border-dashed' },
    { id: 'frame-lava', name: 'Lava Flow', req: 1, reqPrestige: 1, css: 'ring-4 ring-orange-500/50' },
  ];

  const isUnlocked = (reqLevel: number, reqPrestige: number) => {
    if (user.prestige > reqPrestige) return true;
    if (user.prestige === reqPrestige && user.level >= reqLevel) return true;
    return false;
  };

  const handleSelectTitle = (id: string, reqLvl: number, reqPres: number) => {
    if (!isUnlocked(reqLvl, reqPres)) return;
    updateProfileCustomization(id, user.selectedBorder, user.selectedFrame);
  };

  const handleSelectBorder = (id: string, reqLvl: number, reqPres: number) => {
    if (!isUnlocked(reqLvl, reqPres)) return;
    updateProfileCustomization(user.selectedTitle, id, user.selectedFrame);
  };

  const handleSelectFrame = (id: string, reqLvl: number, reqPres: number) => {
    if (!isUnlocked(reqLvl, reqPres)) return;
    updateProfileCustomization(user.selectedTitle, user.selectedBorder, id);
  };

  return (
    <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-8">
      
      {/* Header */}
      <div className="border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4 flex items-center justify-between">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Compass className="text-teal-500 w-5 h-5 shrink-0" />
          <span>RPG Character Customizer</span>
        </h3>
        <span className="text-xs font-black text-teal-500 uppercase bg-teal-500/10 px-3 py-1 rounded-lg">
          Lvl {user.level} {user.prestige > 0 && `(P${user.prestige})`}
        </span>
      </div>

      {/* Avatar Preview */}
      <div className="flex flex-col items-center justify-center py-4 bg-slate-50/50 dark:bg-[#121212]/50 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6">
        <div className={`w-28 h-28 rounded-full overflow-hidden border-4 bg-slate-200 dark:bg-slate-800 ${
          borders.find(b => b.id === user.selectedBorder)?.color || 'border-slate-300'
        } ${
          frames.find(f => f.id === user.selectedFrame)?.css || ''
        }`}>
          <img src={user.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
        </div>

        <h4 className="text-xl font-black text-slate-800 dark:text-slate-100 mt-4">{user.displayName}</h4>
        {user.selectedTitle && (
          <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 bg-slate-100 dark:bg-[#1e1e1e] border border-[#e4e7eb] dark:border-[#2d2d2d] px-3 py-1 rounded-lg mt-1 shadow-sm">
            {user.selectedTitle}
          </span>
        )}
      </div>

      {/* Customizer Sub-Grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Unlocked Titles */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">Character Titles</h4>
          <div className="space-y-2">
            {titles.map(t => {
              const unlocked = isUnlocked(t.req, t.reqPrestige);
              const active = user.selectedTitle === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleSelectTitle(t.id, t.req, t.reqPrestige)}
                  disabled={!unlocked}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    active 
                      ? 'bg-teal-500/10 border-teal-500/30 text-teal-500' 
                      : unlocked 
                      ? 'bg-white/40 dark:bg-[#1e1e1e]/40 border-[#e4e7eb] dark:border-[#2d2d2d] hover:bg-slate-50 dark:hover:bg-[#2d2d2d]/50 cursor-pointer text-slate-700 dark:text-slate-200' 
                      : 'bg-slate-100/50 dark:bg-[#121212]/30 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
                  }`}
                >
                  <span className="text-xs font-bold">{t.id}</span>
                  {!unlocked && (
                    <div className="flex items-center gap-1 text-[9px] font-black uppercase text-slate-400">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{t.reqPrestige > 0 ? `P${t.reqPrestige}` : `Lvl ${t.req}`}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unlocked Borders */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">Avatar Borders</h4>
          <div className="space-y-2">
            {borders.map(b => {
              const unlocked = isUnlocked(b.req, b.reqPrestige);
              const active = user.selectedBorder === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => handleSelectBorder(b.id, b.req, b.reqPrestige)}
                  disabled={!unlocked}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    active 
                      ? 'bg-teal-500/10 border-teal-500/30 text-teal-500' 
                      : unlocked 
                      ? 'bg-white/40 dark:bg-[#1e1e1e]/40 border-[#e4e7eb] dark:border-[#2d2d2d] hover:bg-slate-50 dark:hover:bg-[#2d2d2d]/50 cursor-pointer text-slate-700 dark:text-slate-200' 
                      : 'bg-slate-100/50 dark:bg-[#121212]/30 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
                  }`}
                >
                  <span className="text-xs font-bold">{b.name}</span>
                  {!unlocked && (
                    <div className="flex items-center gap-1 text-[9px] font-black uppercase text-slate-400">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{b.reqPrestige > 0 ? `P${b.reqPrestige}` : `Lvl ${b.req}`}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unlocked Frames */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">Profile Frames</h4>
          <div className="space-y-2">
            {frames.map(f => {
              const unlocked = isUnlocked(f.req, f.reqPrestige);
              const active = user.selectedFrame === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => handleSelectFrame(f.id, f.req, f.reqPrestige)}
                  disabled={!unlocked}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    active 
                      ? 'bg-teal-500/10 border-teal-500/30 text-teal-500' 
                      : unlocked 
                      ? 'bg-white/40 dark:bg-[#1e1e1e]/40 border-[#e4e7eb] dark:border-[#2d2d2d] hover:bg-slate-50 dark:hover:bg-[#2d2d2d]/50 cursor-pointer text-slate-700 dark:text-slate-200' 
                      : 'bg-slate-100/50 dark:bg-[#121212]/30 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
                  }`}
                >
                  <span className="text-xs font-bold">{f.name}</span>
                  {!unlocked && (
                    <div className="flex items-center gap-1 text-[9px] font-black uppercase text-slate-400">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{f.reqPrestige > 0 ? `P${f.reqPrestige}` : `Lvl ${f.req}`}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
