/**
 * AI Interview Coach - Interview History Dashboard
 */
import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import { InterviewSession } from '../types';
import {
  History,
  Calendar,
  Layers,
  Search,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const InterviewHistory: React.FC = () => {
  const { history, setCurrentView, setSelectedHistorySession } = useInterview();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = history.filter((session) => {
    const roleMatch = session.config.role.toLowerCase().includes(searchQuery.toLowerCase());
    const typeMatch = session.config.interviewType.toLowerCase().includes(searchQuery.toLowerCase());
    return roleMatch || typeMatch;
  });

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const handleSelectSession = (sess: InterviewSession) => {
    setSelectedHistorySession(sess);
    setCurrentView('detail');
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E0] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-2">
              <History className="w-3.5 h-3.5" />
              Session Records
            </div>
            <h1 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">Interview History</h1>
            <p className="text-[#71716A] text-sm mt-1">Review past session performance, spoken transcripts, and evaluation reports.</p>
          </div>

          <button
            onClick={() => setCurrentView('setup')}
            className="px-5 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-semibold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4" /> Start New Practice
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by role or type (e.g., Java, Technical)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] shadow-sm"
          />
        </div>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-12 text-center space-y-3 shadow-sm">
            <History className="w-10 h-10 text-[#8A8A80] mx-auto" />
            <h3 className="text-base font-bold text-[#1A1A1A]">No Interview History Found</h3>
            <p className="text-xs text-[#71716A] max-w-md mx-auto">
              You haven't completed any interviews matching this query yet. Start a session to build your interview history.
            </p>
            <button
              onClick={() => setCurrentView('setup')}
              className="mt-2 px-5 py-2 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white rounded-xl text-xs font-semibold"
            >
              Start First Practice
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredHistory.map((sess) => {
              const score = sess.totalScore || sess.summary?.overallScore || 0;
              const qCount = sess.questions?.length || 0;

              return (
                <div
                  key={sess.id}
                  onClick={() => handleSelectSession(sess)}
                  className="bg-white hover:bg-[#F8F9F8] border border-[#E5E5E0] hover:border-[#4A5D4E]/40 p-5 rounded-2xl transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group shadow-sm"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-[#1A1A1A] text-base group-hover:text-[#4A5D4E] transition-colors">
                        {sess.config.role}
                      </h3>
                      <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB]">
                        {sess.config.experienceLevel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#71716A]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#8A8A80]" />
                        {formatDate(sess.startTime)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-[#8A8A80]" />
                        {sess.config.interviewType}
                      </span>
                      <span>•</span>
                      <span>{qCount} Questions Evaluated</span>
                    </div>
                  </div>

                  {/* Score & Arrow */}
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-[#71716A] font-medium block">Overall Score</span>
                      <span
                        className={`text-xl font-extrabold font-mono ${
                          score >= 80
                            ? 'text-[#3B7A57]'
                            : score >= 60
                              ? 'text-[#C07D2B]'
                              : 'text-[#C84B31]'
                        }`}
                      >
                        {score} / 100
                      </span>
                    </div>

                    <ChevronRight className="w-5 h-5 text-[#8A8A80] group-hover:text-[#1A1A1A] transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
