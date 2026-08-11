/**
 * AI Interview Coach - Detailed Interview Report View (/interview/:id)
 */
import React from 'react';
import { useInterview } from '../context/InterviewContext';
import {
  ArrowLeft,
  Award,
  BarChart2,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Volume2,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  Download,
} from 'lucide-react';
import { audioService } from '../services/audio';
import { generateInterviewPdfReport } from '../services/pdf_generator';

export const InterviewDetailView: React.FC = () => {
  const { selectedHistorySession, setCurrentView, settings, setSelectedHistorySession } = useInterview();

  if (!selectedHistorySession) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-[#2D2D2D] space-y-4">
        <p className="text-[#71716A]">No interview session selected.</p>
        <button
          onClick={() => setCurrentView('history')}
          className="px-4 py-2 bg-[#4A5D4E] text-white rounded-xl text-xs font-bold"
        >
          Back to History
        </button>
      </div>
    );
  }

  const session = selectedHistorySession;
  const overallScore = session.totalScore || 0;

  // Compute sub scores from questions
  const evaluatedQuestions = session.questions.filter((q) => q.evaluation);
  const evalCount = evaluatedQuestions.length;

  const avgClarity = evalCount > 0
    ? Math.round(
        (evaluatedQuestions.reduce((acc, curr) => acc + (curr.evaluation?.clarity || 0), 0) / (evalCount * 3)) * 100
      )
    : 80;

  const avgDepth = evalCount > 0
    ? Math.round(
        (evaluatedQuestions.reduce((acc, curr) => acc + (curr.evaluation?.technical_depth || 0), 0) / (evalCount * 3)) * 100
      )
    : 85;

  const avgRelevance = evalCount > 0
    ? Math.round(
        (evaluatedQuestions.reduce((acc, curr) => acc + (curr.evaluation?.relevance || 0), 0) / (evalCount * 3)) * 100
      )
    : 88;

  const playFeedbackSpeech = (feedbackText: string, base64Audio?: string) => {
    audioService.stopAudio();
    if (base64Audio) {
      audioService.playBase64Audio(base64Audio);
    } else {
      audioService.speakTextFallback(feedbackText, settings.preferredVoice);
    }
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E0] pb-6">
          <button
            onClick={() => setCurrentView('history')}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#71716A] hover:text-[#1A1A1A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to History
          </button>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              onClick={() => session && generateInterviewPdfReport(session)}
              className="px-4 py-2.5 bg-white hover:bg-[#F8F9F8] border border-[#E5E5E0] text-[#1A1A1A] font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all"
            >
              <Download className="w-4 h-4 text-[#4A5D4E]" />
              Export PDF
            </button>

            <button
              onClick={() => setCurrentView('setup')}
              className="px-5 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Again
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Detailed Evaluation Report
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
                {session.config.role}
              </h1>
              <p className="text-xs sm:text-sm text-[#71716A] flex items-center gap-3 font-medium">
                <span>{session.config.experienceLevel} Level</span>
                <span>•</span>
                <span>{session.config.interviewType} Interview</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#8A8A80]" />
                  {new Date(session.startTime).toLocaleDateString()}
                </span>
              </p>
            </div>

            {/* Overall Score Badge */}
            <div className="bg-[#F8F9F8] border border-[#E5E5E0] p-4 rounded-2xl text-center min-w-[140px] shadow-sm">
              <span className="text-[11px] font-bold text-[#71716A] uppercase tracking-wider block">
                Overall Score
              </span>
              <span className="text-4xl font-extrabold text-[#1A1A1A]">{overallScore}%</span>
            </div>
          </div>

          {/* Sub Score Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#71716A]">
                <span>Technical Depth</span>
                <span className="text-[#4A5D4E]">{avgDepth}%</span>
              </div>
              <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden mt-1">
                <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgDepth}%` }} />
              </div>
            </div>

            <div className="p-4 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#71716A]">
                <span>Clarity</span>
                <span className="text-[#4A5D4E]">{avgClarity}%</span>
              </div>
              <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden mt-1">
                <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgClarity}%` }} />
              </div>
            </div>

            <div className="p-4 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#71716A]">
                <span>Relevance</span>
                <span className="text-[#4A5D4E]">{avgRelevance}%</span>
              </div>
              <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden mt-1">
                <div className="bg-[#4A5D4E] h-full rounded-full" style={{ width: `${avgRelevance}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Questions and Evaluation Cards */}
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-[#1A1A1A] tracking-tight">
            Question & Answer Analysis ({session.questions.length})
          </h2>

          {session.questions.map((q, idx) => {
            const ev = q.evaluation;
            return (
              <div
                key={q.id || idx}
                className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-5"
              >
                {/* Question Header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E0] pb-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider block">
                      Question #{q.questionNumber || idx + 1}
                    </span>
                    <h3 className="text-base font-extrabold text-[#1A1A1A] font-serif leading-snug">
                      "{q.questionText}"
                    </h3>
                  </div>

                  {ev && (
                    <div className="px-3 py-1 bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-extrabold rounded-lg shrink-0">
                      Score: {ev.overall}/10
                    </div>
                  )}
                </div>

                {/* Candidate Spoken Answer Transcript */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#71716A] uppercase tracking-wider">
                    Candidate Answer Transcript
                  </h4>
                  <div className="p-4 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl text-xs text-[#2D2D2D] font-mono leading-relaxed">
                    {q.answerTranscript || <span className="italic text-[#8A8A80]">No transcript recorded</span>}
                  </div>
                </div>

                {/* AI Evaluation Breakdown */}
                {ev && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider">
                        AI Spoken Feedback & Analysis
                      </h4>

                      <button
                        onClick={() => playFeedbackSpeech(ev.feedback, q.feedbackTtsAudioBase64)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4A5D4E]/10 hover:bg-[#4A5D4E]/20 text-[#4A5D4E] rounded-lg text-xs font-bold transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Replay Spoken AI Feedback
                      </button>
                    </div>

                    <div className="p-4 bg-[#F0F2EF] border border-[#DDE2DB] rounded-xl text-xs text-[#1A1A1A] leading-relaxed">
                      {ev.feedback}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Strengths */}
                      <div className="p-4 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl space-y-2">
                        <span className="font-bold text-[#3B7A57] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Key Strengths
                        </span>
                        <ul className="list-disc list-inside text-[#2D2D2D] space-y-1 pl-1">
                          {ev.strengths && ev.strengths.length > 0 ? (
                            ev.strengths.map((s, i) => <li key={i}>{s}</li>)
                          ) : (
                            <li>Clear and structured answer</li>
                          )}
                        </ul>
                      </div>

                      {/* Weaknesses */}
                      <div className="p-4 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl space-y-2">
                        <span className="font-bold text-[#C84B31] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" />
                          Areas for Improvement
                        </span>
                        <ul className="list-disc list-inside text-[#2D2D2D] space-y-1 pl-1">
                          {ev.weaknesses && ev.weaknesses.length > 0 ? (
                            ev.weaknesses.map((w, i) => <li key={i}>{w}</li>)
                          ) : (
                            <li>Could elaborate further on edge cases</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Suggested Improvement */}
                    {ev.suggested_improvement && (
                      <div className="p-4 bg-white border border-[#E5E5E0] rounded-xl space-y-1.5 text-xs">
                        <span className="font-bold text-[#1A1A1A] block">Suggested Response Refinement</span>
                        <p className="text-[#71716A] leading-relaxed">{ev.suggested_improvement}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
