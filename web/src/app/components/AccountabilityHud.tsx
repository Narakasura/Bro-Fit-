'use client';

import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Award, Zap, ChevronRight, UserPlus } from 'lucide-react';

interface AccountabilityHudProps {
  onTabChange?: (tab: string) => void;
}

export default function AccountabilityHud({ onTabChange }: AccountabilityHudProps) {
  const { user, brother, myTodayFitness, broTodayFitness, connectBrother } = useApp();
  const [inviteInput, setInviteInput] = React.useState('');
  const [connecting, setConnecting] = React.useState(false);
  const [connError, setConnError] = React.useState('');

  const matchup = useMemo(() => {
    const mySteps = myTodayFitness?.steps || 0;
    const broSteps = broTodayFitness?.steps || 0;
    const diff = Math.abs(mySteps - broSteps);

    let leadText = "You are tied today!";
    let status: 'tied' | 'lead' | 'behind' = 'tied';
    
    if (mySteps > broSteps) {
      leadText = `You lead by ${diff.toLocaleString()} steps!`;
      status = 'lead';
    } else if (broSteps > mySteps) {
      const broName = brother?.displayName?.split(' ')[0] || 'Brother';
      leadText = `${broName} leads by ${diff.toLocaleString()} steps!`;
      status = 'behind';
    }

    const total = (mySteps + broSteps) === 0 ? 1 : (mySteps + broSteps);
    const myRatio = (mySteps / total) * 100;

    return { leadText, myRatio, status };
  }, [myTodayFitness.steps, broTodayFitness.steps, brother]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    setConnecting(true);
    setConnError('');
    const success = await connectBrother(inviteInput.trim());
    setConnecting(false);
    if (!success) {
      setConnError('Invalid invite code. Try again!');
    } else {
      setInviteInput('');
    }
  };

  if (!user) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 shadow-md"
    >
      {!brother ? (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center justify-center md:justify-start gap-2">
              <Zap className="text-teal-500 fill-teal-500 w-5 h-5 shrink-0" />
              <span>Connect Your Brother</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              BroFit is built for two. Share your invite code or enter your brother&apos;s code to compete!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <div className="px-5 py-3 border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#121212]/50 rounded-2xl text-center shrink-0 w-full sm:w-auto">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Your Invite Code</div>
              <div className="text-lg font-black text-teal-500 tracking-wider mt-0.5">{user.inviteCode}</div>
            </div>

            <form onSubmit={handleConnect} className="flex gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-48">
                <input
                  type="text"
                  placeholder="Brother's Code"
                  value={inviteInput}
                  onChange={(e) => setInviteInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-sm outline-none text-slate-800 dark:text-slate-100 focus:border-teal-500 transition-all font-bold tracking-wider"
                />
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={connecting}
                className="px-5 py-3 bg-teal-500 text-white font-bold text-sm rounded-2xl shadow-md hover:bg-teal-600 cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>{connecting ? 'Linking...' : 'Connect'}</span>
              </motion.button>
            </form>
          </div>
          {connError && <div className="text-xs text-rose-500 font-bold w-full text-center mt-2">{connError}</div>}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="text-orange-500 w-5 h-5 shrink-0" />
              <span className="text-xs uppercase font-extrabold text-slate-400 tracking-widest">Accountability HUD</span>
            </div>
            
            <motion.span 
              key={matchup.leadText}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`px-3 py-1 text-xs font-black rounded-full border ${
                matchup.status === 'lead' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                  : matchup.status === 'behind'
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                  : 'bg-slate-500/10 border-slate-500/20 text-slate-500'
              }`}
            >
              {matchup.leadText}
            </motion.span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className={`w-12 h-12 rounded-full overflow-hidden border-2 bg-slate-200 dark:bg-slate-800 ${user.selectedBorder || 'border-teal-500'}`}>
                  <img src={user.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-teal-500 text-[10px] text-white px-1.5 rounded-full font-bold shadow-sm">
                  Lvl {user.level}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate flex items-center gap-1">
                  <span>You</span>
                  {user.selectedTitle && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-500/10 text-slate-400 font-semibold truncate max-w-[80px]">
                      {user.selectedTitle}
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-400">
                  {(myTodayFitness.steps).toLocaleString()} steps
                </div>
              </div>
            </div>

            {/* Brother Info */}
            <div className="flex items-center justify-end gap-3 text-right">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate flex items-center justify-end gap-1">
                  {brother.selectedTitle && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-500/10 text-slate-400 font-semibold truncate max-w-[80px]">
                      {brother.selectedTitle}
                    </span>
                  )}
                  <span>{brother.displayName.split(' ')[0]}</span>
                </div>
                <div className="text-xs font-semibold text-slate-400">
                  {(broTodayFitness.steps).toLocaleString()} steps
                </div>
              </div>
              <div className="relative shrink-0">
                <div className={`w-12 h-12 rounded-full overflow-hidden border-2 bg-slate-200 dark:bg-slate-800 ${brother.selectedBorder || 'border-orange-500'}`}>
                  <img src={brother.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-orange-500 text-[10px] text-white px-1.5 rounded-full font-bold shadow-sm">
                  Lvl {brother.level}
                </div>
              </div>
            </div>
          </div>

          {/* Progress match bar */}
          <div className="relative h-3 w-full bg-slate-100 dark:bg-[#121212] rounded-full overflow-hidden flex">
            <motion.div 
              animate={{ width: `${matchup.myRatio}%` }}
              transition={{ type: 'spring', stiffness: 80 }}
              className="h-full bg-gradient-to-r from-teal-400 to-teal-500"
            />
            <motion.div 
              animate={{ width: `${100 - matchup.myRatio}%` }}
              transition={{ type: 'spring', stiffness: 80 }}
              className="h-full bg-gradient-to-r from-orange-400 to-orange-500"
            />
            <div className="absolute top-0 bottom-0 left-[50%] -translate-x-[50%] w-[2px] bg-white dark:bg-[#1a1a1a] opacity-50"></div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-black text-slate-400 tracking-wider">
            <span>{(myTodayFitness.steps / user.dailyStepGoal * 100).toFixed(0)}% of goal</span>
            <span>{(broTodayFitness.steps / brother.dailyStepGoal * 100).toFixed(0)}% of goal</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
