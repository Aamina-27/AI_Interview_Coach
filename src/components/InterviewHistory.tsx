/**
 * AI Interview Coach - Interview History & Past Sessions Dashboard
 */
import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import { InterviewSession } from '../types';
import {
  History,
  Calendar,
  Award,
  Clock,
  Layers,
  Search,
  X,
  ChevronRight,
  FileText,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';

export const InterviewHistory: React.FC = () => {
  const { history, setCurrentView } = useInterview();
  const [selectedSession, setSelectedSession] = useState<InterviewSession | null>(null);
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
            <p className="text-[#71716A] text-sm mt-1">Review past session performance, transcripts, and scores.</p>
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
            className="w-full bg-white border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] shadow-sm"
          />
        </div>

        {/* History Cards / Table */}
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
                  onClick={() => setSelectedSession(sess)}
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
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#8A8A80]" />
                        {sess.summary?.totalDurationMinutes || 10} min
                      </span>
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

        {/* Detailed Session Modal */}
        {selectedSession && (
          <div className="fixed inset-0 z-50 bg-[#1A1A1A]/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-[#E5E5E0] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
              {/* Modal Header */}
              <div className="p-6 border-b border-[#E5E5E0] flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#4A5D4E] uppercase">
                    Session Report Detail
                  </span>
                  <h2 className="text-xl font-bold text-[#1A1A1A]">{selectedSession.config.role}</h2>
                  <p className="text-xs text-[#71716A]">{formatDate(selectedSession.startTime)}</p>
                </div>

                <button
                  onClick={() => setSelectedSession(null)}
                  className="w-8 h-8 rounded-full bg-[#F8F9F8] hover:bg-[#E5EAE6] flex items-center justify-center text-[#2D2D2D] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs bg-[#FBFBFA]">
                {/* Score Summary */}
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E0] flex items-center justify-around text-center shadow-sm">
                  <div>
                    <span className="text-[#71716A] block font-medium">Overall Score</span>
                    <span className="text-2xl font-bold text-[#4A5D4E] font-mono">
                      {selectedSession.totalScore || selectedSession.summary?.overallScore || 0}/100
                    </span>
                  </div>
                  <div className="h-8 w-px bg-[#E5E5E0]" />
                  <div>
                    <span className="text-[#71716A] block font-medium">Questions Answered</span>
                    <span className="text-lg font-bold text-[#1A1A1A] font-mono">
                      {selectedSession.questions.length}
                    </span>
                  </div>
                  <div className="h-8 w-px bg-[#E5E5E0]" />
                  <div>
                    <span className="text-[#71716A] block font-medium">Interview Type</span>
                    <span className="text-sm font-semibold text-[#4A5D4E]">
                      {selectedSession.config.interviewType}
                    </span>
                  </div>
                </div>

                {/* Question Transcripts List */}
                <div className="space-y-4">
                  <h3 className="font-bold text-[#1A1A1A] text-xs uppercase tracking-wider">
                    Questions & Answers Transcript
                  </h3>

                  {selectedSession.questions.map((q, idx) => (
                    <div key={q.id || idx} className="bg-white p-4 rounded-xl border border-[#E5E5E0] space-y-2 shadow-sm">
                      <div className="flex justify-between font-semibold text-[#1A1A1A]">
                        <span>
                          {q.isFollowUp ? 'Follow-Up Question' : `Question #${q.questionNumber}`}
                        </span>
                        {q.evaluation && (
                          <span className="text-[#4A5D4E] font-mono">{q.evaluation.overall}/10</span>
                        )}
                      </div>
                      <p className="text-[#1A1A1A] font-serif font-normal">"{q.questionText}"</p>
                      <div className="bg-[#F8F9F8] p-3 rounded-lg border border-[#E5E5E0] text-[#2D2D2D] italic">
                        <span className="text-[#71716A] not-italic font-semibold text-[10px] block mb-0.5 uppercase">
                          Candidate Answer:
                        </span>
                        "{q.answerTranscript || 'No answer transcript'}"
                      </div>
                      {q.evaluation?.feedback && (
                        <p className="text-[#2D2D2D] text-[11px] bg-[#F0F2EF] p-2.5 rounded-lg border border-[#DDE2DB]">
                          <span className="font-bold text-[#4A5D4E]">Feedback: </span>
                          {q.evaluation.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-[#E5E5E0] bg-[#F8F9F8] flex justify-end">
                <button
                  onClick={() => setSelectedSession(null)}
                  className="px-5 py-2 bg-white hover:bg-[#F0F2EF] text-[#2D2D2D] border border-[#E5E5E0] text-xs font-semibold rounded-xl transition-colors shadow-sm"
                >
                  Close Report
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
