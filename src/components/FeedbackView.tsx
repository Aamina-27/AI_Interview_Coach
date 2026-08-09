/**
 * AI Interview Coach - Answer Evaluation & Feedback View
 */
import React from 'react';
import { useInterview } from '../context/InterviewContext';
import { AudioWaveform } from './AudioWaveform';
import {
  Award,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  Volume2,
  Pause,
  RotateCcw,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export const FeedbackView: React.FC = () => {
  const {
    currentQuestion,
    isPlayingTts,
    playFeedbackAudio,
    stopAudioPlayback,
    proceedToNextQuestion,
    isLoading,
    loadingMessage,
  } = useInterview();

  if (!currentQuestion || !currentQuestion.evaluation) {
    return null;
  }

  const evalResult = currentQuestion.evaluation;

  // Render score bar 1-3
  const renderScoreBar = (label: string, score: number, maxScore = 3) => {
    const percentage = Math.round((score / maxScore) * 100);
    return (
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-[#2D2D2D]">{label}</span>
          <span className="font-mono text-[#1A1A1A] font-bold">
            {score} / {maxScore}
          </span>
        </div>
        <div className="w-full h-2.5 bg-[#F8F9F8] rounded-full overflow-hidden border border-[#E5E5E0] p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              score === 3
                ? 'bg-[#3B7A57]'
                : score === 2
                  ? 'bg-[#C07D2B]'
                  : 'bg-[#C84B31]'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  const isFollowUp = evalResult.next_action === 'follow_up';
  const isEnd = evalResult.next_action === 'end_interview';

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Badge */}
        <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              AI Answer Evaluation
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              {isFollowUp ? 'Follow-Up Recommended' : 'Question Evaluation Complete'}
            </h1>
          </div>

          {/* Overall Question Score Badge */}
          <div className="text-right">
            <span className="text-xs text-[#71716A] block font-medium">Overall Question Score</span>
            <span className="text-3xl font-extrabold font-mono text-[#4A5D4E]">
              {evalResult.overall} <span className="text-sm font-normal text-[#8A8A80]">/ 10</span>
            </span>
          </div>
        </div>

        {/* Audio Spoken Feedback Player */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F0F2EF] border border-[#DDE2DB] flex items-center justify-center text-[#4A5D4E]">
              <Volume2 className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A1A1A] text-sm">Spoken Feedback</h3>
              <p className="text-xs text-[#71716A]">Hear the AI interviewer speak constructive feedback aloud</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AudioWaveform active={isPlayingTts} color="bg-[#4A5D4E]" barCount={12} />
            {isPlayingTts ? (
              <button
                onClick={stopAudioPlayback}
                className="px-4 py-2 bg-[#F8F9F8] hover:bg-[#F0F2EF] text-[#2D2D2D] border border-[#E5E5E0] text-xs font-semibold rounded-xl flex items-center gap-2 transition-colors"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            ) : (
              <button
                onClick={playFeedbackAudio}
                className="px-4 py-2 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all shadow-sm"
              >
                <RotateCcw className="w-4 h-4" /> Replay Audio
              </button>
            )}
          </div>
        </div>

        {/* Question & Transcribed Answer Recaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 space-y-2 shadow-sm">
            <span className="text-xs font-mono font-bold uppercase text-[#4A5D4E]">Question Asked</span>
            <p className="text-sm text-[#1A1A1A] font-serif font-normal leading-relaxed">"{currentQuestion.questionText}"</p>
          </div>

          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 space-y-2 shadow-sm">
            <span className="text-xs font-mono font-bold uppercase text-[#4A5D4E]">Your Spoken Answer</span>
            <p className="text-sm text-[#2D2D2D] italic leading-relaxed">"{currentQuestion.answerTranscript || 'No response recorded'}"</p>
          </div>
        </div>

        {/* 3 Core Metric Scores */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#71716A]">Evaluation Criteria Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {renderScoreBar('Clarity & Delivery', evalResult.clarity, 3)}
            {renderScoreBar('Technical Depth', evalResult.technical_depth, 3)}
            {renderScoreBar('Relevance to Prompt', evalResult.relevance, 3)}
          </div>
        </div>

        {/* Strengths & Weaknesses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#3B7A57] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Key Strengths Identified
            </div>
            <ul className="space-y-2 text-xs text-[#2D2D2D]">
              {evalResult.strengths.length > 0 ? (
                evalResult.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#F8F9F8] p-2.5 rounded-lg border border-[#E5E5E0]">
                    <span className="text-[#3B7A57] font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))
              ) : (
                <li className="text-[#8A8A80] italic">No specific strengths highlighted</li>
              )}
            </ul>
          </div>

          {/* Weaknesses / Areas to Improve */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#C07D2B] font-bold text-sm">
              <XCircle className="w-5 h-5" />
              Areas To Improve
            </div>
            <ul className="space-y-2 text-xs text-[#2D2D2D]">
              {evalResult.weaknesses.length > 0 ? (
                evalResult.weaknesses.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#F8F9F8] p-2.5 rounded-lg border border-[#E5E5E0]">
                    <span className="text-[#C07D2B] font-bold">•</span>
                    <span>{w}</span>
                  </li>
                ))
              ) : (
                <li className="text-[#8A8A80] italic">No critical errors found</li>
              )}
            </ul>
          </div>
        </div>

        {/* Constructive Detailed Feedback */}
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#4A5D4E]" />
            Detailed AI Feedback
          </h3>
          <p className="text-sm text-[#2D2D2D] leading-relaxed bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] font-sans">
            {evalResult.feedback}
          </p>
        </div>

        {/* Suggested Better Answer */}
        {evalResult.suggested_improvement && (
          <div className="bg-[#F0F2EF] border border-[#DDE2DB] rounded-2xl p-6 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-[#4A5D4E] flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#4A5D4E]" />
              Suggested Model Answer & Key Points
            </h3>
            <p className="text-sm text-[#1A1A1A] leading-relaxed bg-white p-4 rounded-xl border border-[#DDE2DB] font-serif">
              "{evalResult.suggested_improvement}"
            </p>
          </div>
        )}

        {/* Next Question / Follow-Up CTA */}
        <div className="pt-4 flex justify-end">
          <button
            onClick={proceedToNextQuestion}
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 flex items-center justify-center gap-3 transition-all hover:scale-105 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{loadingMessage || 'Loading Next Question...'}</span>
              </div>
            ) : (
              <>
                <span>
                  {isEnd
                    ? 'View Final Performance Summary'
                    : isFollowUp
                      ? 'Answer Targeted Follow-Up Question'
                      : 'Proceed to Next Question'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
