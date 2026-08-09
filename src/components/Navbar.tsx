/**
 * AI Interview Coach - Navigation Bar
 */
import React from 'react';
import { useInterview, AppView } from '../context/InterviewContext';
import { Mic, BarChart2, History, Settings, Sparkles, LogOut, PlayCircle } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentView, setCurrentView, session, exitInterview } = useInterview();

  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'landing', label: 'Home', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'setup', label: 'Practice', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E5E0] text-[#2D2D2D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-3 text-left focus:outline-none group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#4A5D4E] flex items-center justify-center text-white shadow-md shadow-[#4A5D4E]/20 group-hover:scale-105 transition-transform">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-base text-[#1A1A1A] tracking-tight leading-none flex items-center gap-2">
              AI Interview Coach
              <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB]">
                PRO
              </span>
            </div>
            <p className="text-xs text-[#8A8A80] mt-0.5 font-medium">Voice Technical Simulator</p>
          </div>
        </button>

        {/* Center Nav Links */}
        {currentView !== 'room' && currentView !== 'feedback' && (
          <nav className="hidden md:flex items-center gap-1 bg-[#F5F5F2] p-1 rounded-xl border border-[#E5E5E0]">
            {navItems.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#4A5D4E] text-white shadow-sm'
                      : 'text-[#71716A] hover:text-[#1A1A1A] hover:bg-white/60'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {session && (currentView === 'room' || currentView === 'feedback') ? (
            <button
              onClick={exitInterview}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C84B31]/10 text-[#C84B31] border border-[#C84B31]/20 hover:bg-[#C84B31]/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit Interview
            </button>
          ) : (
            <button
              onClick={() => setCurrentView('setup')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white shadow-sm transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              Start Interview
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
