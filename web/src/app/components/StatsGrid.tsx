'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Footprints, Droplet, Flame, Activity, Plus, RefreshCw, Zap } from 'lucide-react';

export default function StatsGrid() {
  const { 
    user, 
    brother, 
    myTodayFitness, 
    myTodayWater, 
    broTodayFitness, 
    broTodayWater, 
    addWater, 
    addSteps, 
    isMockMode, 
    triggerManualSync 
  } = useApp();

  if (!user) return null;

  const cardVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.4 } }
  };

  const getRatio = (val: number, goal: number) => {
    return Math.min((val / (goal || 1)) * 100, 100);
  };

  return (
    <div className="space-y-6">
      {/* Sync Banner */}
      <div className="flex items-center justify-between bg-white/40 dark:bg-[#1e1e1e]/40 backdrop-blur-md px-5 py-4 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-2xl">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Google Fit Data Sync Provider
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={triggerManualSync}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-500/10 border border-teal-500/20 text-teal-500 hover:bg-teal-500/20 text-xs font-bold rounded-lg cursor-pointer transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Manual Sync</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Steps Metric Card */}
        <motion.div 
          variants={cardVariants}
          initial="initial"
          animate="animate"
          whileHover={{ y: -2 }}
          className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                  <Footprints className="w-5 h-5" />
                </div>
                <span>Steps Goal</span>
              </h3>
              {isMockMode && (
                <button 
                  onClick={() => addSteps(800)}
                  className="px-2.5 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 text-[10px] font-black rounded-lg cursor-pointer"
                >
                  +800 steps (Mock)
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6 mt-2">
              <div className="space-y-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">You</div>
                <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {(myTodayFitness.steps).toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 font-medium">Goal: {user.dailyStepGoal.toLocaleString()}</div>
                <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${getRatio(myTodayFitness.steps, user.dailyStepGoal)}%` }}
                  />
                </div>
              </div>

              {brother ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{brother.displayName.split(' ')[0]}</div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {(broTodayFitness.steps).toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400 font-medium">Goal: {brother.dailyStepGoal.toLocaleString()}</div>
                  <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${getRatio(broTodayFitness.steps, brother.dailyStepGoal)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-xs text-slate-400 font-bold">Connect brother to compare</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Water / Hydration Card */}
        <motion.div 
          variants={cardVariants}
          initial="initial"
          animate="animate"
          whileHover={{ y: -2 }}
          className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="p-2 bg-sky-500/10 text-sky-500 rounded-xl">
                  <Droplet className="w-5 h-5" />
                </div>
                <span>Hydration (BroFit Tracker)</span>
              </h3>
              
              <div className="flex gap-1.5">
                <motion.button 
                  whileTap={{ scale: 0.94 }}
                  onClick={() => addWater(250)}
                  className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/20 text-xs font-black rounded-lg cursor-pointer flex items-center gap-0.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>250ml</span>
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.94 }}
                  onClick={() => addWater(500)}
                  className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/20 text-xs font-black rounded-lg cursor-pointer flex items-center gap-0.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>500ml</span>
                </motion.button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-2">
              <div className="space-y-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">You</div>
                <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {myTodayWater.intakeAmount} ml
                </div>
                <div className="text-xs text-slate-400 font-medium">Goal: {user.dailyWaterGoal} ml</div>
                <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="bg-sky-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${getRatio(myTodayWater.intakeAmount, user.dailyWaterGoal)}%` }}
                  />
                </div>
              </div>

              {brother ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{brother.displayName.split(' ')[0]}</div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {broTodayWater.intakeAmount} ml
                  </div>
                  <div className="text-xs text-slate-400 font-medium">Goal: {brother.dailyWaterGoal} ml</div>
                  <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${getRatio(broTodayWater.intakeAmount, brother.dailyWaterGoal)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-xs text-slate-400 font-bold">Connect brother to compare</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Calories Burned Card */}
        <motion.div 
          variants={cardVariants}
          initial="initial"
          animate="animate"
          whileHover={{ y: -2 }}
          className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Flame className="w-5 h-5" />
                </div>
                <span>Calories Burned</span>
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-2">
              <div className="space-y-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">You</div>
                <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {myTodayFitness.calories} kcal
                </div>
                <div className="text-xs text-slate-400 font-medium">Target: 500 kcal</div>
                <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${getRatio(myTodayFitness.calories, 500)}%` }}
                  />
                </div>
              </div>

              {brother ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{brother.displayName.split(' ')[0]}</div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {broTodayFitness.calories} kcal
                  </div>
                  <div className="text-xs text-slate-400 font-medium">Target: 500 kcal</div>
                  <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${getRatio(broTodayFitness.calories, 500)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-xs text-slate-400 font-bold">Connect brother to compare</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Active Minutes Card */}
        <motion.div 
          variants={cardVariants}
          initial="initial"
          animate="animate"
          whileHover={{ y: -2 }}
          className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl">
                  <Activity className="w-5 h-5" />
                </div>
                <span>Active Minutes</span>
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-2">
              <div className="space-y-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">You</div>
                <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {myTodayFitness.activeMinutes} mins
                </div>
                <div className="text-xs text-slate-400 font-medium">Goal: 45 mins</div>
                <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="bg-rose-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${getRatio(myTodayFitness.activeMinutes, 45)}%` }}
                  />
                </div>
              </div>

              {brother ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{brother.displayName.split(' ')[0]}</div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {broTodayFitness.activeMinutes} mins
                  </div>
                  <div className="text-xs text-slate-400 font-medium">Goal: 45 mins</div>
                  <div className="w-full bg-slate-100 dark:bg-[#121212] h-2 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${getRatio(broTodayFitness.activeMinutes, 45)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-xs text-slate-400 font-bold">Connect brother to compare</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
