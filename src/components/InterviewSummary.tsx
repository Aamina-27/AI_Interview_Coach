/**
 * AI Interview Coach - Final Performance Analytics Summary
 */
import React from 'react';
import { useInterview } from '../context/InterviewContext';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  BookOpen,
  RotateCcw,
  History,
  Home,
  BarChart3,
  Award,
  AlertTriangle,
  Clock,
  Sparkles,
  Download,
  FileText,
} from 'lucide-react';
import { generateInterviewPdfReport } from '../services/pdf_generator';

export const InterviewSummary: React.FC = () => {
  const { session, setCurrentView } = useInterview();

  if (!session || !session.summary) {
    return (
      <div className="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <p className="text-slate-400">No active interview summary found.</p>
          <button
            onClick={() => setCurrentView('setup')}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  const summary = session.summary;
  const overall = summary.overallScore; // 0-100

  const getScoreBadgeColor = (scorePct: number) => {
    if (scorePct >= 80) return 'text-[#3B7A57] font-bold';
    if (scorePct >= 60) return 'text-[#C07D2B] font-bold';
    return 'text-[#C84B31] font-bold';
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold">
            <Trophy className="w-4 h-4 text-[#4A5D4E]" />
            Interview Session Complete
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
            Performance Summary Report
          </h1>
          <p className="text-[#71716A] text-sm">
            {session.config.role} ({session.config.experienceLevel}) • {summary.totalDurationMinutes} minutes duration
          </p>
        </div>

        {/* Overall Score Hero Card */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 text-center space-y-6 shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E5EAE6]/40 via-transparent to-transparent pointer-events-none" />

          <div className="relative inline-block">
            <div className="w-36 h-36 rounded-full bg-[#F8F9F8] border-4 border-[#4A5D4E]/30 flex flex-col items-center justify-center mx-auto shadow-md">
              <span className="text-4xl font-extrabold text-[#1A1A1A] font-mono tracking-tight">{overall}</span>
              <span className="text-xs font-bold text-[#71716A] uppercase tracking-widest mt-0.5">/ 100</span>
            </div>
          </div>

          <div className="max-w-md mx-auto">
            <h2 className="text-xl font-bold text-[#1A1A1A]">
              {overall >= 80
                ? 'Strong Performance!'
                : overall >= 60
                  ? 'Solid Foundation - Needs Targeted Refinement'
                  : 'Needs Practice & Conceptual Revision'}
            </h2>
            <p className="text-xs text-[#71716A] mt-1 leading-relaxed">
              Calculated across {session.questions.length} questions based on objective technical depth, response clarity, and relevance.
            </p>
          </div>

          {/* 3 Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#E5E5E0]">
            <div className="bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] text-center">
              <span className="text-xs text-[#71716A] font-medium block mb-1">Clarity Score</span>
              <span className={`text-2xl font-mono ${getScoreBadgeColor(summary.clarityScorePercentage)}`}>
                {summary.clarityScorePercentage}%
              </span>
            </div>

            <div className="bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] text-center">
              <span className="text-xs text-[#71716A] font-medium block mb-1">Technical Knowledge</span>
              <span className={`text-2xl font-mono ${getScoreBadgeColor(summary.technicalScorePercentage)}`}>
                {summary.technicalScorePercentage}%
              </span>
            </div>

            <div className="bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] text-center">
              <span className="text-xs text-[#71716A] font-medium block mb-1">Relevance Score</span>
              <span className={`text-2xl font-mono ${getScoreBadgeColor(summary.relevanceScorePercentage)}`}>
                {summary.relevanceScorePercentage}%
              </span>
            </div>
          </div>
        </div>

        {/* Strengths vs Weaknesses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strongest Areas */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#3B7A57] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Strongest Areas
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2D2D]">
              {summary.strongestAreas.map((area, idx) => (
                <li key={idx} className="flex items-start gap-2.5 bg-[#F8F9F8] p-3 rounded-xl border border-[#E5E5E0]">
                  <span className="text-[#3B7A57] font-bold">✓</span>
                  <span className="font-medium text-[#1A1A1A]">{area}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#C07D2B] font-bold text-sm">
              <XCircle className="w-5 h-5" />
              Areas To Improve
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2D2D]">
              {summary.areasToImprove.map((area, idx) => (
                <li key={idx} className="flex items-start gap-2.5 bg-[#F8F9F8] p-3 rounded-xl border border-[#E5E5E0]">
                  <span className="text-[#C07D2B] font-bold">•</span>
                  <span className="font-medium text-[#1A1A1A]">{area}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Questions You Struggled With */}
        {summary.struggledQuestions && summary.struggledQuestions.length > 0 && (
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#C84B31] font-bold text-sm border-b border-[#E5E5E0] pb-3">
              <AlertTriangle className="w-5 h-5" />
              Questions You Struggled With ({summary.struggledQuestions.length})
            </div>

            <div className="space-y-4">
              {summary.struggledQuestions.map((sq, idx) => (
                <div key={idx} className="bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] space-y-2.5 text-xs">
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-bold text-[#1A1A1A] text-sm">"{sq.question}"</p>
                    <span className="font-mono text-[#C84B31] bg-[#C84B31]/10 border border-[#C84B31]/20 px-2 py-0.5 rounded font-bold">
                      {sq.score}/10
                    </span>
                  </div>
                  <p className="text-[#71716A] italic">Your answer: "{sq.answer}"</p>
                  <p className="text-[#2D2D2D] bg-[#F0F2EF] p-2.5 rounded-lg border border-[#DDE2DB]">
                    <span className="font-bold text-[#4A5D4E]">AI Feedback: </span>
                    {sq.feedback}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Topics */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-[#4A5D4E] font-bold text-sm">
            <BookOpen className="w-5 h-5" />
            Recommended Review Topics
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {summary.recommendedTopics.map((topic, idx) => (
              <div
                key={idx}
                className="bg-[#F8F9F8] p-3.5 rounded-xl border border-[#E5E5E0] text-xs text-[#1A1A1A] font-medium flex items-center gap-3"
              >
                <span className="w-2 h-2 rounded-full bg-[#4A5D4E]" />
                <span>{topic}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => session && generateInterviewPdfReport(session)}
            className="w-full sm:w-auto px-6 py-4 rounded-xl font-bold text-[#1A1A1A] bg-[#E5EAE6] hover:bg-[#D5E0D8] border border-[#C2D1C6] flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Download className="w-5 h-5 text-[#4A5D4E]" />
            Export PDF Report
          </button>

          <button
            onClick={() => setCurrentView('setup')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            <RotateCcw className="w-5 h-5" />
            Practice Again
          </button>

          <button
            onClick={() => setCurrentView('history')}
            className="w-full sm:w-auto px-6 py-4 rounded-xl font-medium text-[#2D2D2D] hover:text-[#1A1A1A] bg-white hover:bg-[#F8F9F8] border border-[#E5E5E0] flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <History className="w-5 h-5" />
            View Interview History
          </button>

          <button
            onClick={() => setCurrentView('landing')}
            className="w-full sm:w-auto px-6 py-4 rounded-xl font-medium text-[#71716A] hover:text-[#1A1A1A] bg-[#F8F9F8] hover:bg-white border border-[#E5E5E0] flex items-center justify-center gap-2 transition-all"
          >
            <Home className="w-5 h-5" />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
