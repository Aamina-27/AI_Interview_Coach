/**
 * AI Interview Coach - Microphone Control Component
 */
import React from 'react';
import { useInterview } from '../../context/InterviewContext';
import { Mic, MicOff, Square, Play, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import { AudioWaveform } from '../AudioWaveform';

export const MicrophoneControl: React.FC = () => {
  const {
    isRecording,
    recordingSeconds,
    countdownSeconds,
    isTranscribing,
    startRecordingManual,
    finishAnswerManual,
    audioError,
  } = useInterview();

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 flex flex-col items-center text-center space-y-4 shadow-sm">
      {/* State 1: Transcribing / Evaluating */}
      {isTranscribing && (
        <div className="space-y-3 py-2">
          <div className="w-12 h-12 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] flex items-center justify-center text-[#4A5D4E] mx-auto animate-spin">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1A1A1A]">Processing your answer...</p>
            <p className="text-xs text-[#71716A] mt-0.5">STT engine is converting spoken speech to text transcript</p>
          </div>
        </div>
      )}

      {/* State 2: Countdown Timer before auto-mic start */}
      {!isTranscribing && countdownSeconds !== null && !isRecording && (
        <div className="space-y-3 py-2">
          <p className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider">
            Get Ready To Answer
          </p>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] font-mono tracking-tight animate-pulse">
            Microphone starting in <span className="text-[#4A5D4E]">{countdownSeconds}</span>s
          </div>
          <div>
            <button
              onClick={startRecordingManual}
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-sm inline-flex items-center gap-2 transition-all hover:scale-105"
            >
              <Mic className="w-4 h-4" />
              Start Recording Now
            </button>
          </div>
        </div>
      )}

      {/* State 3: Active Recording */}
      {!isTranscribing && isRecording && (
        <div className="space-y-4 py-2 w-full max-w-md">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#3B7A57] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B7A57] animate-ping" />
              ● Listening...
            </span>
            <span className="text-[#1A1A1A] font-mono text-sm">{formatTimer(recordingSeconds)}</span>
          </div>

          <AudioWaveform active={true} color="bg-[#3B7A57]" barCount={24} />

          <button
            onClick={finishAnswerManual}
            className="w-full py-4 rounded-xl font-bold text-white bg-[#3B7A57] hover:bg-[#2E6F40] shadow-md shadow-[#3B7A57]/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Square className="w-5 h-5 fill-current" />
            Finish Answer
          </button>
        </div>
      )}

      {/* State 4: Idle / Manual Start Override */}
      {!isTranscribing && countdownSeconds === null && !isRecording && (
        <div className="space-y-3 py-2">
          <p className="text-xs text-[#71716A] font-medium">Ready when you are. Press below to record your response.</p>

          <button
            onClick={startRecordingManual}
            className="px-8 py-4 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-md shadow-[#4A5D4E]/20 inline-flex items-center gap-3 transition-all hover:scale-105"
          >
            <Mic className="w-5 h-5" />
            Start Voice Answer
          </button>
        </div>
      )}

      {/* Audio Error Banner */}
      {audioError && (
        <div className="bg-[#C84B31]/10 border border-[#C84B31]/20 text-[#C84B31] p-3 rounded-xl text-xs flex items-center gap-2.5 mt-2 text-left w-full max-w-lg">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p className="flex-1">{audioError}</p>
        </div>
      )}
    </div>
  );
};
