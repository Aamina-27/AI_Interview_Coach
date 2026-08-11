/**
 * AI Interview Coach - Auth-Aware Navigation Bar
 */
import React, { useState, useRef, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import { useAuth } from '../context/AuthContext';
import { AppView } from '../types';
import {
  Mic,
  History,
  Settings,
  Sparkles,
  LogOut,
  PlayCircle,
  User as UserIcon,
  ChevronDown,
  LogIn,
  Layers,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentView, setCurrentView, session, exitInterview } = useInterview();
  const { isAuthenticated, profile, user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (view: AppView) => {
    if (session && session.status === 'IN_PROGRESS' && view !== 'room') {
      if (!window.confirm('Leaving now will pause your active interview. Continue?')) {
        return;
      }
    }
    setCurrentView(view);
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    setCurrentView('landing');
  };

  const navLinks = [
    { view: 'setup' as AppView, label: 'Practice', icon: <PlayCircle className="w-4 h-4" /> },
    { view: 'progress' as AppView, label: 'Progress', icon: <TrendingUp className="w-4 h-4" /> },
    { view: 'history' as AppView, label: 'History', icon: <History className="w-4 h-4" /> },
    { view: 'settings' as AppView, label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FBFBFA]/90 backdrop-blur-md border-b border-[#E5E5E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-[#4A5D4E] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Mic className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-[#1A1A1A] leading-none">
              AI Interview Coach
            </span>
            <span className="text-[10px] text-[#71716A] font-medium tracking-wide mt-0.5">
              Voice Technical Practice
            </span>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Main View Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => handleNav(item.view)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB]'
                      : 'text-[#71716A] hover:text-[#1A1A1A] hover:bg-[#F8F9F8]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Active Session Badge */}
          {session && session.status === 'IN_PROGRESS' && (
            <button
              onClick={() => handleNav('room')}
              className="px-3 py-1.5 rounded-xl bg-[#4A5D4E] text-white text-xs font-bold shadow-sm flex items-center gap-2 animate-pulse"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-300" />
              <span>Interview Active</span>
            </button>
          )}

          {/* Auth Button or User Menu Dropdown */}
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F0F2EF] hover:bg-[#E5EAE6] border border-[#DDE2DB] text-[#1A1A1A] transition-all text-xs font-semibold"
              >
                <div className="w-6 h-6 rounded-full bg-[#4A5D4E] text-white flex items-center justify-center font-bold text-[10px]">
                  {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="max-w-[100px] truncate hidden sm:inline">
                  {profile?.full_name?.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#71716A]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E5E0] rounded-2xl shadow-xl py-2 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-[#E5E5E0] mb-1">
                    <p className="font-bold text-[#1A1A1A] truncate">{profile?.full_name || 'Candidate'}</p>
                    <p className="text-[11px] text-[#8A8A80] truncate">{user?.email}</p>
                  </div>

                  <button
                    onClick={() => handleNav('setup')}
                    className="w-full text-left px-4 py-2 hover:bg-[#F8F9F8] text-[#2D2D2D] font-medium flex items-center gap-2.5 md:hidden"
                  >
                    <PlayCircle className="w-4 h-4 text-[#4A5D4E]" />
                    Practice Dashboard
                  </button>

                  <button
                    onClick={() => handleNav('profile')}
                    className="w-full text-left px-4 py-2 hover:bg-[#F8F9F8] text-[#2D2D2D] font-medium flex items-center gap-2.5"
                  >
                    <UserIcon className="w-4 h-4 text-[#4A5D4E]" />
                    User Profile
                  </button>

                  <button
                    onClick={() => handleNav('progress')}
                    className="w-full text-left px-4 py-2 hover:bg-[#F8F9F8] text-[#2D2D2D] font-medium flex items-center gap-2.5"
                  >
                    <TrendingUp className="w-4 h-4 text-[#4A5D4E]" />
                    Progress & Analytics
                  </button>

                  <button
                    onClick={() => handleNav('history')}
                    className="w-full text-left px-4 py-2 hover:bg-[#F8F9F8] text-[#2D2D2D] font-medium flex items-center gap-2.5"
                  >
                    <History className="w-4 h-4 text-[#4A5D4E]" />
                    Interview History
                  </button>

                  <button
                    onClick={() => handleNav('settings')}
                    className="w-full text-left px-4 py-2 hover:bg-[#F8F9F8] text-[#2D2D2D] font-medium flex items-center gap-2.5"
                  >
                    <Settings className="w-4 h-4 text-[#4A5D4E]" />
                    Settings
                  </button>

                  <div className="border-t border-[#E5E5E0] my-1" />

                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-2 hover:bg-[#C84B31]/10 text-[#C84B31] font-semibold flex items-center gap-2.5"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNav('login')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#4A5D4E] hover:bg-[#F0F2EF] border border-[#DDE2DB] transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] transition-all shadow-sm hidden sm:inline-flex"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
