import React from 'react';
import { motion } from 'framer-motion';
import { Users, Share2, Award, TrendingUp, ChevronRight, Copy } from 'lucide-react';
import { UserProfile } from '../types';

export default function ReferralComponent({ profile }: { profile: UserProfile | null }) {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="p-4 space-y-6">
      {/* Commission Overview */}
      <div className="bg-gradient-to-br from-bg-card to-bg-deep rounded-3xl p-8 border border-primary/20 shadow-2xl relative overflow-hidden group text-center">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
        <p className="text-primary text-xs font-bold tracking-[0.3em] uppercase mb-2">Total Commission</p>
        <h2 className="text-5xl font-black text-white italic tracking-tighter mb-4">₹0.00</h2>
        <div className="inline-flex items-center gap-2 px-4 py-1 bg-primary/10 rounded-full border border-primary/20 text-primary text-[10px] font-bold uppercase">
          <TrendingUp className="w-3 h-3" /> Level 3 Agency
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Direct Team" value="0" sub="Level 1" color="text-primary" />
        <StatCard label="Total Team" value="0" sub="All Levels" color="text-white" />
      </div>

      {/* Invite Section */}
      <div className="bg-bg-card rounded-3xl p-6 border border-primary/20 space-y-6">
        <div>
          <h3 className="text-xl font-black mb-1">Invite Friends</h3>
          <p className="text-gray-500 text-sm">Earn up to 2.5% commission on every bet</p>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Invitation Code</p>
              <p className="text-xl font-black font-mono tracking-tighter">{profile?.referralCode || '...'}</p>
            </div>
            <button 
              onClick={() => copyToClipboard(profile?.referralCode || '')}
              className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20 hover:bg-primary/20 transition-all"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>

          <button className="w-full py-4 bg-primary text-bg-deep font-black rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:bg-accent transition-all">
            <Share2 className="w-5 h-5" /> Share Invite Link
          </button>
        </div>
      </div>

      {/* Tiers */}
      <div className="space-y-4">
        <h3 className="text-primary font-bold text-xs uppercase tracking-widest px-2">Agency Levels</h3>
        <div className="space-y-3">
          <TierRow level="1" commission="1.5%" color="bg-primary" />
          <TierRow level="2" commission="0.7%" color="bg-gray-400" />
          <TierRow level="3" commission="0.3%" color="bg-yellow-800" />
        </div>
      </div>

      {/* Info List */}
      <div className="bg-bg-card rounded-3xl p-6 border border-primary/10 space-y-4">
        <h4 className="font-bold flex items-center gap-2 text-sm mb-2">
          <Award className="w-4 h-4 text-primary" />
          Agency Rules
        </h4>
        <div className="space-y-3">
          <RuleItem text="Commission is settled every 24 hours automatically." />
          <RuleItem text="Invalid or duplicate accounts will be disqualified." />
          <RuleItem text="Higher level agency gets prioritized support." />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string, value: string, sub: string, color: string }) {
  return (
    <div className="bg-bg-card p-5 rounded-3xl border border-primary/10 relative overflow-hidden group">
      <div className="absolute bottom-0 right-0 p-2 opacity-5 scale-150 rotate-12">
        <Users className="w-12 h-12" />
      </div>
      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-3xl font-black italic ${color} mb-1 transition-all group-hover:scale-105`}>{value}</p>
      <p className="text-[10px] text-gray-600 font-medium">{sub}</p>
    </div>
  );
}

function TierRow({ level, commission, color }: { level: string, commission: string, color: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-bg-card rounded-2xl border border-primary/5 hover:border-primary/10 transition-all cursor-pointer group">
      <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center font-black text-bg-deep shadow-lg`}>
        L{level}
      </div>
      <div className="flex-1">
        <p className="text-sm font-bold">Level {level} Subordinates</p>
        <p className="text-xs text-gray-500">Get {commission} rebate on betting volume</p>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-primary transition-colors" />
    </div>
  );
}

function RuleItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 text-xs text-gray-400 leading-relaxed">
      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
      <p>{text}</p>
    </div>
  );
}
