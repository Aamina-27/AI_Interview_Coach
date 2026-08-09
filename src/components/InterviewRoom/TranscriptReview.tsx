/**
 * AI Interview Coach - Transcript Review & Submission Component
 */
import React from 'react';
import { useInterview } from '../../context/InterviewContext';
import { FileText, Send, RotateCcw, Edit3 } from 'lucide-react';

export const TranscriptReview: React.FC = () => {
  const {
    transcribedText,
    setTranscribedText,
    submitAnswerForEvaluation,
    startRecordingManual,
    isLoading,
  } = useInterview();

  if (!transcribedText && transcribedText !== '') return null;

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#4A5D4E]" />
          <h3 className="text-sm font-bold text-[#1A1A1A]">Your Spoken Answer Transcript</h3>
        </div>
        <span className="text-xs text-[#71716A]">Editable before AI evaluation</span>
      </div>

      <textarea
        value={transcribedText}
        onChange={(e) => setTranscribedText(e.target.value)}
        placeholder="Your transcribed answer will appear here..."
        rows={4}
        className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl p-4 text-sm text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] font-sans leading-relaxed resize-y"
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={startRecordingManual}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#E5E5E0] bg-[#F8F9F8] hover:bg-white text-[#2D2D2D] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Re-record Answer
        </button>

        <button
          type="button"
          onClick={() => submitAnswerForEvaluation()}
          disabled={isLoading || !transcribedText.trim()}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-md shadow-[#4A5D4E]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          Submit For AI Evaluation
        </button>
      </div>
    </div>
  );
};
