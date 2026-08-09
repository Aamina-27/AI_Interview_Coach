/**
 * AI Interview Coach - Interview Room Top Bar
 */
import React, { useState, useEffect } from 'react';
import { useInterview } from '../../context/InterviewContext';
import { Mic, Clock, LogOut, ShieldCheck } from 'lucide-react';

export const TopBar: React.FC = () => {
  const { session, currentQuestion, exitInterview } = useInterview();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!session) return null;

  const currentIdx = (currentQuestion?.questionNumber || 1);
  const totalQ = session.config.totalQuestions;

  return (
    <div className="bg-white border-b border-[#E5E5E0] px-4 sm:px-6 py-3.5 flex items-center justify-between">
      {/* Left: Role and Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#4A5D4E] flex items-center justify-center text-white shadow-sm">
          <Mic className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1A1A1A] text-sm tracking-tight">{session.config.role}</span>
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB]">
              {session.config.experienceLevel}
            </span>
          </div>
          <p className="text-xs text-[#71716A]">{session.config.interviewType} Interview</p>
        </div>
      </div>

      {/* Center: Question Counter & Timer */}
      <div className="flex items-center gap-6">
        <div className="text-center">
          <span className="text-xs text-[#71716A] font-medium block">Question</span>
          <span className="text-sm font-bold text-[#1A1A1A] font-mono">
            {currentIdx} <span className="text-[#8A8A80] font-normal">/ {totalQ}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-[#F8F9F8] px-3 py-1.5 rounded-lg border border-[#E5E5E0] text-[#1A1A1A] font-mono text-xs">
          <Clock className="w-3.5 h-3.5 text-[#4A5D4E]" />
          <span>{formatTimer(elapsedSeconds)}</span>
        </div>
      </div>

      {/* Right: Exit */}
      <button
        onClick={exitInterview}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F8F9F8] hover:bg-[#C84B31]/10 text-[#71716A] hover:text-[#C84B31] border border-[#E5E5E0] hover:border-[#C84B31]/30 transition-all"
      >
        <LogOut className="w-3.5 h-3.5" />
        Exit Interview
      </button>
    </div>
  );
};
