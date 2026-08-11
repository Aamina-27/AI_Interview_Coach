import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import {
  TrendingUp,
  Award,
  BarChart2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Zap,
  Sliders,
  Target,
  Clock,
  ChevronRight,
  XCircle,
} from 'lucide-react';
import { InterviewSession } from '../types';

export const ProgressView: React.FC = () => {
  const { history, setCurrentView, startNewInterviewSession } = useInterview();

  // Filter completed sessions with score data
  const completedSessions = history
    .filter((s) => s.status === 'COMPLETED' || (s.totalScore !== undefined && s.totalScore > 0))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()); // Chronological order

  // Session Comparison state
  const [sessionAId, setSessionAId] = useState<string>(completedSessions[0]?.id || '');
  const [sessionBId, setSessionBId] = useState<string>(completedSessions[completedSessions.length - 1]?.id || '');

  const sessionA = completedSessions.find((s) => s.id === sessionAId);
  const sessionB = completedSessions.find((s) => s.id === sessionBId);

  // Overall analytics calculation from actual stored session evaluations
  const totalCompleted = completedSessions.length;
  const allEvaluatedQuestions = completedSessions
    .flatMap((s) => s.questions || [])
    .filter((q) => q.evaluation);

  const totalQuestionsAnswered = allEvaluatedQuestions.length;

  const avgOverallScore = totalCompleted > 0
    ? Math.round(completedSessions.reduce((acc, s) => acc + (s.totalScore || 0), 0) / totalCompleted)
    : 0;

  const bestScore = totalCompleted > 0
    ? Math.max(...completedSessions.map((s) => s.totalScore || 0))
    : 0;

  const avgDepth = totalQuestionsAnswered > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.technical_depth || 0), 0) / (totalQuestionsAnswered * 3)) * 100)
    : 0;

  const avgClarity = totalQuestionsAnswered > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.clarity || 0), 0) / (totalQuestionsAnswered * 3)) * 100)
    : 0;

  const avgRelevance = totalQuestionsAnswered > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.relevance || 0), 0) / (totalQuestionsAnswered * 3)) * 100)
    : 0;

  // Extract real weak areas from question evaluations
  const weaknessFrequency: Record<string, number> = {};
  allEvaluatedQuestions.forEach((q) => {
    (q.evaluation?.weaknesses || []).forEach((w) => {
      const cleanW = w.trim();
      if (cleanW) {
        weaknessFrequency[cleanW] = (weaknessFrequency[cleanW] || 0) + 1;
      }
    });
  });

  const sortedWeaknesses = Object.entries(weaknessFrequency)
    .sort((a, b) => b[1] - a[1])
    .map(([topic]) => topic);

  // Top weak topics to practice
  const topWeakTopics = sortedWeaknesses.slice(0, 4);

  const handlePracticeWeakAreas = () => {
    if (topWeakTopics.length === 0) return;
    setCurrentView('setup');
  };

  // Compute Session Comparison Deltas
  const getSessionMetrics = (session?: InterviewSession) => {
    if (!session) return { overall: 0, depth: 0, clarity: 0, relevance: 0, questionsCount: 0 };
    const evQs = (session.questions || []).filter((q) => q.evaluation);
    const count = evQs.length;

    const overall = session.totalScore || 0;
    const depth = count > 0 ? Math.round((evQs.reduce((acc, q) => acc + (q.evaluation?.technical_depth || 0), 0) / (count * 3)) * 100) : 0;
    const clarity = count > 0 ? Math.round((evQs.reduce((acc, q) => acc + (q.evaluation?.clarity || 0), 0) / (count * 3)) * 100) : 0;
    const relevance = count > 0 ? Math.round((evQs.reduce((acc, q) => acc + (q.evaluation?.relevance || 0), 0) / (count * 3)) * 100) : 0;

    return { overall, depth, clarity, relevance, questionsCount: session.questions?.length || 0 };
  };

  const metricsA = getSessionMetrics(sessionA);
  const metricsB = getSessionMetrics(sessionB);

  const overallDelta = metricsB.overall - metricsA.overall;
  const depthDelta = metricsB.depth - metricsA.depth;
  const clarityDelta = metricsB.clarity - metricsA.clarity;
  const relevanceDelta = metricsB.relevance - metricsA.relevance;

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E0] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Performance & Progress Analytics
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
              Interview Analytics & Progress Trends
            </h1>
            <p className="text-xs sm:text-sm text-[#71716A]">
              Real-time progress metrics derived directly from your authenticated interview records.
            </p>
          </div>

          <button
            onClick={() => setCurrentView('setup')}
            className="px-5 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 self-start sm:self-auto transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Start New Session
          </button>
        </div>

        {/* Aggregate Key Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl space-y-1 shadow-sm">
            <span className="text-[11px] font-bold text-[#71716A] uppercase tracking-wider block">Avg Overall Score</span>
            <span className="text-3xl font-extrabold text-[#1A1A1A]">{avgOverallScore}%</span>
            <span className="text-[10px] text-[#4A5D4E] font-medium block">Across all completed</span>
          </div>

          <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl space-y-1 shadow-sm">
            <span className="text-[11px] font-bold text-[#71716A] uppercase tracking-wider block">Best Score</span>
            <span className="text-3xl font-extrabold text-[#3B7A57]">{bestScore}%</span>
            <span className="text-[10px] text-[#71716A] font-medium block">Personal best</span>
          </div>

          <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl space-y-1 shadow-sm">
            <span className="text-[11px] font-bold text-[#71716A] uppercase tracking-wider block">Interviews Done</span>
            <span className="text-3xl font-extrabold text-[#1A1A1A]">{totalCompleted}</span>
            <span className="text-[10px] text-[#71716A] font-medium block">Total completed sessions</span>
          </div>

          <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl space-y-1 shadow-sm">
            <span className="text-[11px] font-bold text-[#71716A] uppercase tracking-wider block">Questions Answered</span>
            <span className="text-3xl font-extrabold text-[#1A1A1A]">{totalQuestionsAnswered}</span>
            <span className="text-[10px] text-[#71716A] font-medium block">Evaluated questions</span>
          </div>
        </div>

        {/* Chronological Score Progress Chart */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[#1A1A1A]">Performance Over Time</h2>
              <p className="text-xs text-[#71716A]">Score trajectory across your completed interview sessions</p>
            </div>
            <BarChart2 className="w-5 h-5 text-[#4A5D4E]" />
          </div>

          {completedSessions.length === 0 ? (
            <div className="p-8 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] text-center space-y-2">
              <p className="text-sm font-bold text-[#1A1A1A]">No Interview History Yet</p>
              <p className="text-xs text-[#71716A]">
                Complete your first interview session to start tracking your performance curve over time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Custom SVG Line Chart */}
              <div className="relative h-48 w-full pt-4 pb-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  {[0, 25, 50, 75, 100].map((val) => {
                    const y = 140 - (val / 100) * 120;
                    return (
                      <g key={val}>
                        <line x1="0" y1={y} x2="500" y2={y} stroke="#E5E5E0" strokeDasharray="3 3" strokeWidth="1" />
                        <text x="5" y={y - 2} fill="#A0A096" fontSize="9" fontWeight="bold">
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Score Path */}
                  {completedSessions.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#4A5D4E"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={completedSessions
                        .map((s, idx) => {
                          const x = (idx / (completedSessions.length - 1)) * 460 + 30;
                          const score = s.totalScore || 0;
                          const y = 140 - (score / 100) * 120;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                  )}

                  {/* Data Points */}
                  {completedSessions.map((s, idx) => {
                    const x = completedSessions.length === 1 ? 250 : (idx / (completedSessions.length - 1)) * 460 + 30;
                    const score = s.totalScore || 0;
                    const y = 140 - (score / 100) * 120;
                    return (
                      <g key={s.id || idx}>
                        <circle cx={x} cy={y} r="6" fill="#4A5D4E" stroke="#FFFFFF" strokeWidth="2" />
                        <text x={x} y={y - 10} textAnchor="middle" fill="#1A1A1A" fontSize="10" fontWeight="bold">
                          {score}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Category Breakdown Progress */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E5E5E0]">
                <div className="p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1A1A1A]">
                    <span>Technical Depth</span>
                    <span className="text-[#4A5D4E]">{avgDepth}%</span>
                  </div>
                  <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgDepth}%` }}></div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1A1A1A]">
                    <span>Clarity & Pace</span>
                    <span className="text-[#4A5D4E]">{avgClarity}%</span>
                  </div>
                  <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgClarity}%` }}></div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#1A1A1A]">
                    <span>Relevance & Directness</span>
                    <span className="text-[#4A5D4E]">{avgRelevance}%</span>
                  </div>
                  <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgRelevance}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Feature 3: Practice Weak Areas Panel */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E0] pb-3 gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#C07D2B]" />
              <div>
                <h2 className="text-base font-extrabold text-[#1A1A1A]">Practice Weak Areas</h2>
                <p className="text-xs text-[#71716A]">Calculated from your real question evaluations</p>
              </div>
            </div>

            {topWeakTopics.length > 0 && (
              <button
                onClick={handlePracticeWeakAreas}
                className="px-4 py-2 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                Practice Weak Areas Now
              </button>
            )}
          </div>

          {topWeakTopics.length === 0 ? (
            <div className="p-6 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] text-center space-y-2">
              <p className="text-xs font-bold text-[#1A1A1A]">Insufficient Evaluation Data</p>
              <p className="text-xs text-[#71716A]">
                Complete a few more interviews to identify reliable weak areas for targeted practice.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {topWeakTopics.map((topic, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#C07D2B] shrink-0" />
                    <span className="font-bold text-[#1A1A1A]">{topic}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-[#C07D2B]/10 text-[#C07D2B] border border-[#C07D2B]/20 rounded font-bold text-[10px]">
                    Needs Practice
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feature 4: Session Comparison Tool */}
        {completedSessions.length >= 2 && (
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-6">
            <div className="border-b border-[#E5E5E0] pb-3">
              <h2 className="text-base font-extrabold text-[#1A1A1A]">Session Comparison</h2>
              <p className="text-xs text-[#71716A]">Select any two completed sessions to compare side-by-side performance</p>
            </div>

            {/* Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#71716A] uppercase tracking-wider block">Session A (Baseline)</label>
                <select
                  value={sessionAId}
                  onChange={(e) => setSessionAId(e.target.value)}
                  className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl p-3 text-xs font-medium text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E]"
                >
                  {completedSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.config.role} - {new Date(s.startTime).toLocaleDateString()} ({s.totalScore}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#71716A] uppercase tracking-wider block">Session B (Comparison)</label>
                <select
                  value={sessionBId}
                  onChange={(e) => setSessionBId(e.target.value)}
                  className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl p-3 text-xs font-medium text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E]"
                >
                  {completedSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.config.role} - {new Date(s.startTime).toLocaleDateString()} ({s.totalScore}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comparison Results Card */}
            {sessionA && sessionB && (
              <div className="p-5 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center border-b border-[#E5E5E0] pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-[#71716A] uppercase block">Session A Score</span>
                    <span className="text-2xl font-extrabold text-[#1A1A1A]">{metricsA.overall}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#71716A] uppercase block">Session B Score</span>
                    <span className="text-2xl font-extrabold text-[#1A1A1A]">{metricsB.overall}%</span>
                  </div>
                </div>

                {/* Score Delta Indicator */}
                <div className="flex items-center justify-center gap-2 p-3 bg-white rounded-lg border border-[#E5E5E0] text-xs font-bold">
                  <span>Score Change:</span>
                  <span className={overallDelta >= 0 ? 'text-[#3B7A57]' : 'text-[#C84B31]'}>
                    {overallDelta >= 0 ? `+${overallDelta} pts (Improved)` : `${overallDelta} pts (Declined)`}
                  </span>
                </div>

                {/* Sub Score Comparisons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-lg border border-[#E5E5E0] space-y-1">
                    <div className="flex justify-between font-bold text-[#1A1A1A]">
                      <span>Technical Depth</span>
                      <span className={depthDelta >= 0 ? 'text-[#3B7A57]' : 'text-[#C84B31]'}>
                        {depthDelta >= 0 ? `+${depthDelta}%` : `${depthDelta}%`}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#71716A] flex justify-between">
                      <span>A: {metricsA.depth}%</span>
                      <span>B: {metricsB.depth}%</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-[#E5E5E0] space-y-1">
                    <div className="flex justify-between font-bold text-[#1A1A1A]">
                      <span>Clarity & Pace</span>
                      <span className={clarityDelta >= 0 ? 'text-[#3B7A57]' : 'text-[#C84B31]'}>
                        {clarityDelta >= 0 ? `+${clarityDelta}%` : `${clarityDelta}%`}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#71716A] flex justify-between">
                      <span>A: {metricsA.clarity}%</span>
                      <span>B: {metricsB.clarity}%</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-[#E5E5E0] space-y-1">
                    <div className="flex justify-between font-bold text-[#1A1A1A]">
                      <span>Relevance</span>
                      <span className={relevanceDelta >= 0 ? 'text-[#3B7A57]' : 'text-[#C84B31]'}>
                        {relevanceDelta >= 0 ? `+${relevanceDelta}%` : `${relevanceDelta}%`}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#71716A] flex justify-between">
                      <span>A: {metricsA.relevance}%</span>
                      <span>B: {metricsB.relevance}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
