'use client';

import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import AuthScreen from './components/AuthScreen';
import AccountabilityHud from './components/AccountabilityHud';
import StatsGrid from './components/StatsGrid';
import RankSystem from './components/RankSystem';
import AchievementsSystem from './components/AchievementsSystem';
import LeaderboardSection from './components/LeaderboardSection';
import ProfileCustomizer from './components/ProfileCustomizer';
import HistoryCharts from './components/HistoryCharts';
import AdminPanel from './components/AdminPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Trophy, 
  Award, 
  Compass, 
  Sliders, 
  Bell, 
  LogOut, 
  Sun, 
  Moon, 
  User, 
  Flame, 
  LayoutDashboard,
  Trash2
} from 'lucide-react';

export default function Page() {
  const { 
    user, 
    loading, 
    logout, 
    notifications, 
    dismissNotification, 
    isMockMode 
  } = useApp();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showNotifications, setShowNotifications] = useState(false);

  // Toggle theme utility
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Configure theme on mount
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f8] dark:bg-[#121212] transition-colors duration-300">
        <div className="flex flex-col items-center gap-3">
          <Activity className="w-12 h-12 text-teal-500 animate-spin" />
          <span className="text-xs font-black uppercase text-slate-400 tracking-widest">Loading BroFit RPG...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Animation tab config
  const tabVariants = {
    hidden: { opacity: 0, x: 15 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -15, transition: { duration: 0.15 } }
  };

  return (
    <div className="min-h-screen pb-24 bg-[#f4f6f8] dark:bg-[#121212] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* 1. Global Navigation Header */}
      <header className="bg-white/80 dark:bg-[#1e1e1e]/80 backdrop-blur-xl border-b border-[#e4e7eb] dark:border-[#2d2d2d] sticky top-0 z-40 px-6 py-4 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <Activity className="w-8 h-8 text-teal-500" strokeWidth={2.5} />
            <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-teal-500 to-orange-500 bg-clip-text text-transparent">
              BroFit
            </h1>
            {isMockMode && (
              <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-500 px-2 py-0.5 border border-amber-500/20 rounded-md">
                Mock
              </span>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3 relative">
            
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#121212]/50 dark:hover:bg-[#121212] border border-[#e4e7eb] dark:border-[#2d2d2d] text-slate-500 dark:text-slate-400 cursor-pointer transition-all"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Bell */}
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#121212]/50 dark:hover:bg-[#121212] border border-[#e4e7eb] dark:border-[#2d2d2d] text-slate-500 dark:text-slate-400 cursor-pointer relative transition-all"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 bg-white dark:bg-[#1e1e1e] border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-2xl p-4 shadow-xl z-50 max-h-[350px] overflow-y-auto"
                >
                  <div className="flex items-center justify-between border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-2 mb-3">
                    <span className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Activity Log alerts</span>
                    <span className="text-[10px] bg-slate-100 dark:bg-[#121212] text-slate-400 font-bold px-2 py-0.5 rounded-md">
                      {notifications.length} Unread
                    </span>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400 font-bold">
                      No notifications yet! Get moving.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {notifications.map(n => (
                        <div key={n.id} className="p-3 bg-slate-50/50 dark:bg-[#121212]/30 border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-xl flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold leading-snug">{n.message}</p>
                            <span className="text-[9px] text-slate-400 mt-1 block">
                              {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <button 
                            onClick={() => dismissNotification(n.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-md transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Logout Action */}
            <button 
              onClick={logout}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#121212]/50 dark:hover:bg-[#121212] border border-[#e4e7eb] dark:border-[#2d2d2d] text-rose-500 cursor-pointer transition-all flex items-center gap-1.5 font-bold text-xs"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Page Grid */}
      <main className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        
        {/* Tab Routing Renders */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={tabVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6"
          >
            {activeTab === 'dashboard' && (
              <>
                <AccountabilityHud onTabChange={setActiveTab} />
                <StatsGrid />
                <HistoryCharts />
              </>
            )}

            {activeTab === 'ladder' && <RankSystem />}

            {activeTab === 'leaderboard' && <LeaderboardSection />}

            {activeTab === 'achievements' && <AchievementsSystem />}

            {activeTab === 'customizer' && <ProfileCustomizer />}

            {activeTab === 'admin' && <AdminPanel />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. iOS-Style Bottom Navigation Tab Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/80 dark:bg-[#1e1e1e]/80 backdrop-blur-xl border-t border-[#e4e7eb] dark:border-[#2d2d2d] z-40 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] select-none">
        <div className="max-w-md mx-auto grid grid-cols-6 gap-1 px-4">
          
          {/* Dashboard Tab */}
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">HUD</span>
          </button>

          {/* RPG Ladder Tab */}
          <button 
            onClick={() => setActiveTab('ladder')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'ladder' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <Flame className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">Ladder</span>
          </button>

          {/* Leaderboard Tab */}
          <button 
            onClick={() => setActiveTab('leaderboard')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'leaderboard' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <Trophy className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">Ranks</span>
          </button>

          {/* Achievements Tab */}
          <button 
            onClick={() => setActiveTab('achievements')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'achievements' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <Award className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">Badges</span>
          </button>

          {/* Customizer Tab */}
          <button 
            onClick={() => setActiveTab('customizer')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'customizer' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <Compass className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">Custom</span>
          </button>

          {/* Admin Controller Tab */}
          <button 
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              activeTab === 'admin' ? 'text-teal-500 scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <Sliders className="w-5 h-5 shrink-0" />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-wide">Admin</span>
          </button>

        </div>
      </nav>

    </div>
  );
}
