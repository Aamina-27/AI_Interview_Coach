/**
 * AI Interview Coach - Interviewer Avatar Component
 */
import React from 'react';
import { useInterview } from '../../context/InterviewContext';
import { AudioWaveform } from '../AudioWaveform';
import { Volume2, VolumeX, Mic, BrainCircuit, RefreshCw, Play, Pause } from 'lucide-react';

export const InterviewerAvatar: React.FC = () => {
  const {
    currentQuestion,
    avatarState,
    isPlayingTts,
    playCurrentQuestionAudio,
    stopAudioPlayback,
  } = useInterview();

  const getStatusLabel = () => {
    switch (avatarState) {
      case 'SPEAKING':
        return 'AI Interviewer is speaking...';
      case 'LISTENING':
        return 'Listening to candidate answer...';
      case 'THINKING':
        return 'Evaluating response & context...';
      case 'IDLE':
      default:
        return 'Get ready to answer...';
    }
  };

  const getAvatarGlow = () => {
    switch (avatarState) {
      case 'SPEAKING':
        return 'ring-4 ring-[#4A5D4E]/50 shadow-xl shadow-[#4A5D4E]/30 scale-105';
      case 'LISTENING':
        return 'ring-4 ring-[#3B7A57]/60 shadow-xl shadow-[#3B7A57]/30 animate-pulse';
      case 'THINKING':
        return 'ring-4 ring-[#C07D2B]/50 shadow-xl shadow-[#C07D2B]/30';
      case 'IDLE':
      default:
        return 'ring-1 ring-[#DDE2DB] shadow-md';
    }
  };

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 md:p-8 flex flex-col items-center justify-between space-y-6 text-center relative overflow-hidden shadow-sm">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#E5EAE6]/50 via-transparent to-transparent pointer-events-none" />

      {/* Avatar Visual Node */}
      <div className="relative pt-4">
        <div
          className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#4A5D4E] flex items-center justify-center text-white transition-all duration-500 ${getAvatarGlow()}`}
        >
          {avatarState === 'SPEAKING' && <Volume2 className="w-14 h-14 animate-pulse" />}
          {avatarState === 'LISTENING' && <Mic className="w-14 h-14 text-[#E5EAE6]" />}
          {avatarState === 'THINKING' && <BrainCircuit className="w-14 h-14 text-[#F0F2EF] animate-spin" />}
          {avatarState === 'IDLE' && <Volume2 className="w-12 h-12 opacity-80" />}
        </div>

        {/* Live Status Badge */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-3 py-1 rounded-full border border-[#E5E5E0] text-xs font-semibold text-[#1A1A1A] flex items-center gap-2 shadow-md">
          <span
            className={`w-2 h-2 rounded-full ${
              avatarState === 'SPEAKING'
                ? 'bg-[#4A5D4E] animate-ping'
                : avatarState === 'LISTENING'
                  ? 'bg-[#3B7A57] animate-ping'
                  : avatarState === 'THINKING'
                    ? 'bg-[#C07D2B] animate-pulse'
                    : 'bg-[#8A8A80]'
            }`}
          />
          {getStatusLabel()}
        </div>
      </div>

      {/* Waveform Visualization */}
      <div className="w-full max-w-sm py-2">
        <AudioWaveform
          active={avatarState === 'SPEAKING' || avatarState === 'LISTENING'}
          color={avatarState === 'LISTENING' ? 'bg-[#3B7A57]' : 'bg-[#4A5D4E]'}
          barCount={20}
        />
      </div>

      {/* Spoken Question Text Display */}
      {currentQuestion && (
        <div className="w-full max-w-2xl bg-[#F0F2EF] rounded-xl p-5 border border-[#DDE2DB] text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#4A5D4E]">
              {currentQuestion.isFollowUp ? 'Targeted Follow-Up Question' : `Question #${currentQuestion.questionNumber}`}
            </span>

            {/* Replay TTS Button */}
            <div className="flex items-center gap-2">
              {isPlayingTts ? (
                <button
                  onClick={stopAudioPlayback}
                  className="px-2.5 py-1 rounded bg-white hover:bg-[#F8F9F8] text-[#2D2D2D] border border-[#E5E5E0] text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Pause className="w-3.5 h-3.5 text-[#4A5D4E]" />
                  Pause
                </button>
              ) : (
                <button
                  onClick={playCurrentQuestionAudio}
                  className="px-2.5 py-1 rounded bg-white hover:bg-[#F8F9F8] text-[#4A5D4E] border border-[#DDE2DB] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Replay Audio
                </button>
              )}
            </div>
          </div>

          <p className="text-base sm:text-lg font-serif font-normal text-[#1A1A1A] leading-relaxed">
            "{currentQuestion.questionText}"
          </p>
        </div>
      )}
    </div>
  );
};
