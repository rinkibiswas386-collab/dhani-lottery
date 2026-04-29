import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, LogIn } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

export default function Auth() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8"
      >
        <div className="w-24 h-24 bg-gradient-to-tr from-primary to-accent rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/40 mx-auto mb-4">
          <Trophy className="w-12 h-12 text-bg-deep" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-white">DHAN LOTTERY</h1>
        <p className="text-primary font-medium tracking-widest text-xs mt-2 uppercase">Ultimate Fortune & Luck</p>
      </motion.div>

      <div className="w-full space-y-4">
        <div className="bg-bg-card p-8 rounded-3xl border border-primary/20 shadow-xl">
          <h2 className="text-xl font-bold mb-6">Welcome Back</h2>
          
          <button 
            onClick={signInWithGoogle}
            className="w-full py-4 bg-primary text-bg-deep font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-accent transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            <LogIn className="w-5 h-5" />
            Continue with Google
          </button>
          
          <div className="mt-6 flex items-center gap-4 py-2">
            <div className="flex-1 h-[1px] bg-primary/20"></div>
            <span className="text-gray-500 text-xs font-bold uppercase">Safe & Secure</span>
            <div className="flex-1 h-[1px] bg-primary/20"></div>
          </div>
          
          <p className="mt-6 text-sm text-gray-400">
            By continuing, you agree to our <span className="text-primary cursor-pointer underline">Terms of Service</span> and <span className="text-primary cursor-pointer underline">Privacy Policy</span>.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-4 opacity-50 grayscale scale-90">
        {/* Support logos placeholders */}
        <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">SSL SECURE</span>
        <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">24/7 SUPPORT</span>
        <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">FAST WITHDRAW</span>
      </div>
    </div>
  );
}
