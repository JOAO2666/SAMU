import React from 'react';
import { Shield, Phone, Activity, LogOut, User as UserIcon, Settings, Info } from 'lucide-react';
import { auth } from '../lib/firebase';

interface LayoutProps {
  children: React.ReactNode;
  onNavigate: (view: 'main' | 'profile' | 'about' | 'history') => void;
  currentView: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, onNavigate, currentView }) => {
  const user = auth.currentUser;

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-rose-500 selection:text-white pb-24 overflow-x-hidden">
      {/* Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-64 bg-rose-600/10 blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="border-b border-white/5 bg-black/60 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-md mx-auto px-6 py-5 flex items-center justify-between">
          <button onClick={() => onNavigate('main')} className="flex items-center gap-3">
            <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-rose-600/30">
              <Shield className="w-7 h-7 text-white fill-current" />
            </div>
            <div className="text-left">
              <h1 className="text-xl font-black tracking-tighter leading-none">SAMU</h1>
              <p className="text-[9px] uppercase tracking-[0.3em] text-rose-500 font-bold">Vale do São Francisco</p>
            </div>
          </button>
          
          <div className="flex items-center gap-3">
            {user && (
              <button 
                onClick={() => onNavigate('profile')}
                className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/20 transition-all ${currentView === 'profile' ? 'border-rose-500 ring-2 ring-rose-500/20' : ''}`}
              >
                {user.photoURL ? (
                  <img src={user.photoURL} className="w-full h-full rounded-full" alt="Profile" />
                ) : (
                  <UserIcon className="w-5 h-5" />
                )}
              </button>
            )}
            <a 
              href="tel:192" 
              className="bg-rose-600 hover:bg-rose-500 active:scale-95 transition-all w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl shadow-rose-600/20"
            >
              <Phone className="w-6 h-6 text-white fill-current" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-6 pt-8">
        {children}
      </main>

      {/* Status Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-[340px] z-40">
        <div className="bg-neutral-900/90 backdrop-blur-2xl px-8 py-4 rounded-[32px] border border-white/10 shadow-2xl flex items-center justify-between">
          <button onClick={() => onNavigate('main')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'main' ? 'text-rose-500' : 'opacity-30'}`}>
            <Shield className="w-6 h-6" />
            <span className="text-[8px] uppercase font-black tracking-widest">Início</span>
          </button>
          <div className="h-8 w-[1px] bg-white/10" />
          <button onClick={() => onNavigate('profile')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'profile' ? 'text-blue-500' : 'opacity-30'}`}>
            <Settings className="w-6 h-6" />
            <span className="text-[8px] uppercase font-black tracking-widest">Saúde</span>
          </button>
          <div className="h-8 w-[1px] bg-white/10" />
          <button onClick={() => onNavigate('history')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'history' ? 'text-emerald-500' : 'opacity-30'}`}>
            <Activity className="w-6 h-6" />
            <span className="text-[8px] uppercase font-black tracking-widest">Registros</span>
          </button>
          <div className="h-8 w-[1px] bg-white/10" />
          <button onClick={() => onNavigate('about')} className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'about' ? 'text-white' : 'opacity-30'}`}>
            <Info className="w-6 h-6" />
            <span className="text-[8px] uppercase font-black tracking-widest">Sobre</span>
          </button>
        </div>
      </div>
    </div>
  );
};

