import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, ArrowDownCircle, ArrowUpCircle, History, Landmark, CreditCard, QrCode } from 'lucide-react';
import { UserProfile } from '../types';
import { db } from '../lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export default function WalletComponent({ profile }: { profile: UserProfile | null }) {
  const [amount, setAmount] = useState(100);

  const handleDepositMock = async () => {
    if (!profile) return;
    await updateDoc(doc(db, "users", profile.uid), {
      balance: increment(amount)
    });
    alert(`Mock deposit of ₹${amount} successful!`);
  };

  return (
    <div className="p-4 space-y-6">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-primary to-accent rounded-3xl p-8 text-bg-deep shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2 opacity-80">
            <Wallet className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-widest">Available Balance</span>
          </div>
          <h2 className="text-5xl font-black italic tracking-tighter mb-6">₹{(profile?.balance || 0).toFixed(2)}</h2>
          
          <div className="flex gap-4">
            <button className="flex-1 py-3 bg-bg-deep/10 rounded-xl font-bold flex items-center justify-center gap-2 border border-bg-deep/20">
              <ArrowDownCircle className="w-4 h-4" /> Deposit
            </button>
            <button className="flex-1 py-3 bg-bg-deep/10 rounded-xl font-bold flex items-center justify-center gap-2 border border-bg-deep/20">
              <ArrowUpCircle className="w-4 h-4" /> Withdraw
            </button>
          </div>
        </div>
      </div>

      {/* Deposit Options */}
      <div className="space-y-4">
        <h3 className="text-primary font-bold text-xs uppercase tracking-widest px-2">Fast Recharge</h3>
        <div className="bg-bg-card rounded-3xl p-6 border border-primary/20 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {[100, 500, 1000, 2000, 5000, 10000].map(amt => (
              <button 
                key={amt}
                onClick={() => setAmount(amt)}
                className={`py-3 rounded-xl border-2 transition-all font-bold ${amount === amt ? 'bg-primary/10 border-primary text-primary' : 'border-white/5 text-gray-500'}`}
              >
                ₹{amt}
              </button>
            ))}
          </div>

          <button 
            onClick={handleDepositMock}
            className="w-full py-4 bg-primary text-bg-deep font-black rounded-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all text-lg uppercase tracking-widest"
          >
            Deposit Now
          </button>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-3 gap-4">
        <PaymentMethodIcon icon={Landmark} label="Net Banking" />
        <PaymentMethodIcon icon={CreditCard} label="Cards" />
        <PaymentMethodIcon icon={QrCode} label="UPI / QR" />
      </div>

      {/* History */}
      <div className="bg-bg-card rounded-3xl p-6 border border-primary/10">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-bold flex items-center gap-2 text-sm">
            <History className="w-4 h-4 text-primary" />
            Recent Transactions
          </h4>
          <button className="text-[10px] text-primary font-bold uppercase underline">View All</button>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <div>
              <p className="text-sm font-bold">Game Bet</p>
              <p className="text-[10px] text-gray-500">WinGo 1m - #1234</p>
            </div>
            <div className="text-right">
              <p className="text-red-500 font-bold">-₹10.00</p>
              <p className="text-[8px] text-gray-600">May 12, 10:45 AM</p>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-bold">Game Winning</p>
              <p className="text-[10px] text-gray-500">WinGo 1m - #1233</p>
            </div>
            <div className="text-right">
              <p className="text-green-500 font-bold">+₹18.00</p>
              <p className="text-[8px] text-gray-600">May 12, 10:44 AM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentMethodIcon({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 bg-bg-card rounded-2xl border border-primary/5 hover:border-primary/20 transition-all cursor-pointer group">
      <Icon className="w-6 h-6 text-gray-400 group-hover:text-primary" />
      <span className="text-[10px] text-gray-400 group-hover:text-white uppercase font-bold text-center">{label}</span>
    </div>
  );
}
