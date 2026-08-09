/**
 * AI Interview Coach - Right Progress Panel
 */
import React from 'react';
import { useInterview } from '../../context/InterviewContext';
import { CheckCircle, AlertCircle, HelpCircle, Layers } from 'lucide-react';

export const ProgressPanel: React.FC = () => {
  const { session, currentQuestion } = useInterview();

  if (!session) return null;

  const questions = session.questions || [];
  const currentIdx = (currentQuestion?.questionNumber || 1);
  const totalQ = session.config.totalQuestions;
  const progressPercent = Math.min(100, Math.round((currentIdx / totalQ) * 100));

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-6 shadow-sm sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#4A5D4E]" />
          <h3 className="text-sm font-bold text-[#1A1A1A]">Interview Progress</h3>
        </div>
        <span className="text-xs font-mono text-[#4A5D4E] font-bold bg-[#F0F2EF] px-2 py-0.5 rounded border border-[#DDE2DB]">
          {progressPercent}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-[#71716A] font-medium">
          <span>Question {currentIdx} of {totalQ}</span>
          <span>{totalQ - currentIdx} remaining</span>
        </div>
        <div className="w-full h-2.5 bg-[#F8F9F8] rounded-full overflow-hidden border border-[#E5E5E0] p-0.5">
          <div
            className="h-full bg-[#4A5D4E] rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question History Timeline */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#71716A]">Questions Log</h4>

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const isCurrent = currentQuestion?.id === q.id;
            const isEvaluated = !!q.evaluation;
            const score = q.evaluation?.overall;

            return (
              <div
                key={q.id || idx}
                className={`p-3 rounded-xl border text-xs transition-all ${
                  isCurrent
                    ? 'bg-[#F0F2EF] border-[#4A5D4E]/40 text-[#1A1A1A]'
                    : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#71716A]'
                }`}
              >
                <div className="flex items-center justify-between font-semibold mb-1">
                  <span className="flex items-center gap-1.5">
                    {q.isFollowUp ? (
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#E5EAE6] text-[#4A5D4E] border border-[#DDE2DB]">
                        Follow-Up
                      </span>
                    ) : (
                      <span className="text-[#2D2D2D]">Q#{q.questionNumber}</span>
                    )}
                  </span>

                  {isEvaluated ? (
                    <span
                      className={`font-mono px-2 py-0.5 rounded font-bold ${
                        score! >= 7
                          ? 'bg-[#3B7A57]/10 text-[#3B7A57] border border-[#3B7A57]/30'
                          : score! >= 5
                            ? 'bg-[#C07D2B]/10 text-[#C07D2B] border border-[#C07D2B]/30'
                            : 'bg-[#C84B31]/10 text-[#C84B31] border border-[#C84B31]/30'
                      }`}
                    >
                      {score}/10
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[10px] text-[#4A5D4E] animate-pulse font-bold">In Progress</span>
                  ) : (
                    <span className="text-[#8A8A80]">Pending</span>
                  )}
                </div>

                <p className="line-clamp-2 text-[#2D2D2D] font-normal leading-relaxed">{q.questionText}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
