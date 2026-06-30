'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, User, Zap, AlertTriangle } from 'lucide-react';

export default function AuthScreen() {
  const { loginWithEmail, signUpWithEmail, loginWithGoogle, loginAsDemo, isMockMode, setIsMockMode } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Google Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f6f8] dark:bg-[#121212] p-6 transition-all duration-300">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[350px] h-[350px] bg-[#14b8a6] opacity-10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[350px] h-[350px] bg-[#f97316] opacity-10 rounded-full blur-[100px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white/70 dark:bg-[#1e1e1e]/70 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-[32px] p-8 shadow-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-teal-500/10 text-teal-500 rounded-2xl mb-4">
            <Activity className="w-10 h-10 animate-pulse" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-teal-500 to-orange-500 bg-clip-text text-transparent">
            BroFit
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Accountability Fitness RPG
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl flex items-start gap-3 text-sm"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="font-semibold">{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500 transition-all font-medium"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500 transition-all font-medium"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/50 dark:bg-[#121212]/50 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500 transition-all font-medium"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>{isSignUp ? 'Create RPG Account' : 'Enter BroFit'}</span>
            )}
          </motion.button>
        </form>

        <div className="relative my-6 text-center">
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#e4e7eb] dark:bg-[#2d2d2d]"></span>
          <span className="relative z-10 px-3 bg-[#f4f6f8] dark:bg-[#1e1e1e] text-xs font-semibold text-slate-400 uppercase tracking-widest transition-all">
            or continue with
          </span>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handleGoogleLogin}
          type="button"
          className="w-full py-3.5 border border-[#e4e7eb] dark:border-[#2d2d2d] bg-white/40 dark:bg-[#121212]/40 rounded-2xl flex items-center justify-center gap-3 font-bold hover:bg-slate-50 dark:hover:bg-[#121212]/70 transition-all cursor-pointer text-slate-700 dark:text-slate-300"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114-3.478 0-6.3-2.822-6.3-6.3 0-3.478 2.822-6.3 6.3-6.3 1.63 0 3.11.618 4.238 1.63L21.1 4.77C18.828 2.657 15.82 1.371 12.24 1.371 6.275 1.37 1.371 6.274 1.371 12.24S6.274 23.11 12.24 23.11c5.966 0 10.87-4.903 10.87-10.87 0-.648-.068-1.285-.188-1.954h-10.68z"/>
          </svg>
          <span>Sync with Google Account</span>
        </motion.button>

        <div className="mt-8 pt-6 border-t border-[#e4e7eb] dark:border-[#2d2d2d] space-y-4">
          <div className="text-center font-bold text-sm text-teal-500">
            <Zap className="inline-block w-4 h-4 mr-1 shrink-0 -mt-0.5" />
            <span>Instant Demo (Mock Offline Mode)</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => loginAsDemo('brad')}
              className="py-3 bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 font-bold rounded-xl text-xs transition-all cursor-pointer"
            >
              Brad (You)
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => loginAsDemo('chad')}
              className="py-3 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-bold rounded-xl text-xs transition-all cursor-pointer"
            >
              Chad (You)
            </motion.button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs font-bold text-slate-400 hover:text-teal-500 transition-all cursor-pointer"
          >
            {isSignUp ? 'Already have an account? Sign In' : 'New to BroFit RPG? Create Account'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
