import React from 'react';

interface NavbarProps {
  fullName: string;
  email: string;
  onLogout: () => void;
}

export default function Navbar({ fullName, email, onLogout }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#111827]/80 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
             <span className="text-white font-extrabold text-xl">T</span>
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">TaskFlow</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <a href="#" className="text-white font-medium hover:text-purple-400 transition-colors">Dashboard</a>
          <a href="#" className="text-white/60 font-medium hover:text-white transition-colors">Projects</a>
          <a href="#" className="text-white/60 font-medium hover:text-white transition-colors">Files</a>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end mr-2">
            <span className="text-sm font-semibold text-white">{fullName || "System Admin"}</span>
            <span className="text-xs text-white/50">{email || "admin@taskflow.local"}</span>
          </div>
          <button 
            onClick={onLogout} 
            className="px-5 py-2.5 bg-white/5 hover:bg-red-500/20 text-white/80 hover:text-red-400 border border-white/10 hover:border-red-500/30 rounded-full text-sm font-semibold transition-all">
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
}
