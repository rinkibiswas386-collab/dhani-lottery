/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Wallet, Users, LayoutDashboard, History, Bell, Menu, X, ChevronRight, UserCircle } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';
import socket from './lib/socket';
import WinGo from './components/WinGo';
import WalletComponent from './components/Wallet';
import ReferralComponent from './components/Referral';
import AuthComponent from './components/Auth';
import { GameState, UserProfile } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'referral' | 'profile'>('home');
  const [gameStates, setGameStates] = useState<Record<string, GameState>>({});
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Sync profile
        const userRef = doc(db, 'users', u.uid);
        onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            setProfile(snapshot.data() as UserProfile);
          } else {
            // Create profile
            const newProfile: UserProfile = {
              uid: u.uid,
              phoneNumber: u.phoneNumber || '',
              balance: 0,
              winningBalance: 0,
              referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
              referrerId: null,
              inviteCode: '',
            };
            setDoc(userRef, newProfile);
          }
        });
      } else {
        setProfile(null);
      }
    });

    socket.on('timer_sync', (states) => {
      setGameStates(states);
    });

    return () => {
      unsubAuth();
      socket.off('timer_sync');
    };
  }, []);

  const renderContent = () => {
    if (!user) return <AuthComponent />;

    switch (activeTab) {
      case 'home':
        return <WinGo gameStates={gameStates} profile={profile} />;
      case 'wallet':
        return <WalletComponent profile={profile} />;
      case 'referral':
        return <ReferralComponent profile={profile} />;
      case 'profile':
        return (
          <div className="p-6 space-y-6">
            <div className="bg-bg-card rounded-2xl p-6 border border-primary/20 flex items-center space-y-4 flex-col">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border-2 border-primary">
                <UserCircle className="w-12 h-12 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">{profile?.referralCode}</h2>
                <p className="text-gray-400 text-sm">{user.email || profile?.phoneNumber || 'No Contact Info'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-bg-card p-4 rounded-xl border border-primary/10">
                <p className="text-gray-400 text-xs">Total Balance</p>
                <p className="text-primary font-bold text-lg">₹{(profile?.balance || 0).toFixed(2)}</p>
              </div>
              <div className="bg-bg-card p-4 rounded-xl border border-primary/10">
                <p className="text-gray-400 text-xs">Lottery Wallet</p>
                <p className="text-primary font-bold text-lg">₹{(profile?.winningBalance || 0).toFixed(2)}</p>
              </div>
            </div>

            <button 
              onClick={() => auth.signOut()}
              className="w-full py-4 bg-red-600/20 text-red-500 rounded-xl border border-red-500/30 font-medium hover:bg-red-600/30 transition-colors"
            >
              Log Out
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bg-deep text-white font-sans max-w-md mx-auto relative overflow-hidden flex flex-col">
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between bg-bg-card border-b border-primary/10 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-primary to-accent rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Trophy className="w-5 h-5 text-bg-deep" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            DHAN LOTTERY
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Bell className="w-5 h-5 text-primary cursor-pointer" />
          <button onClick={() => setShowMenu(!showMenu)}>
            {showMenu ? <X className="w-6 h-6 text-primary" /> : <Menu className="w-6 h-6 text-primary" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (user ? 'in' : 'out')}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-bg-card border-t border-primary/20 px-4 py-3 flex justify-around items-center z-50">
        <NavItem active={activeTab === 'home'} icon={LayoutDashboard} label="Home" onClick={() => setActiveTab('home')} />
        <NavItem active={activeTab === 'wallet'} icon={Wallet} label="Wallet" onClick={() => setActiveTab('wallet')} />
        <NavItem active={activeTab === 'referral'} icon={Users} label="Agency" onClick={() => setActiveTab('referral')} />
        <NavItem active={activeTab === 'profile'} icon={UserCircle} label="Account" onClick={() => setActiveTab('profile')} />
      </nav>

      {/* Side Menu Overlay */}
      <AnimatePresence>
        {showMenu && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[60]"
              onClick={() => setShowMenu(false)}
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-64 bg-bg-card z-[70] p-6 shadow-2xl border-l border-primary/20"
            >
              <div className="space-y-6">
                <h3 className="text-primary font-bold text-sm tracking-widest uppercase">Quick Links</h3>
                <div className="space-y-4">
                  <MenuLink icon={History} label="Betting History" />
                  <MenuLink icon={Trophy} label="Winning List" />
                  <MenuLink icon={Bell} label="Notifications" />
                  <MenuLink icon={Users} label="Invite Friends" />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ active, icon: Icon, label, onClick }: { active: boolean, icon: any, label: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-primary scale-110' : 'text-gray-500 hover:text-primary/60'}`}>
      <Icon className={`w-5 h-5 ${active ? 'fill-primary/20' : ''}`} />
      <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
      {active && <motion.div layoutId="navIndicator" className="w-1 h-1 bg-primary rounded-full" />}
    </button>
  );
}

function MenuLink({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <div className="flex items-center justify-between py-2 cursor-pointer group">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
        <span className="text-gray-300 group-hover:text-white transition-colors">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-600" />
    </div>
  );
}

