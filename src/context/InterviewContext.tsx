/**
 * AI Interview Coach - Central State Context
 */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  AvatarState,
  InterviewConfig,
  InterviewSession,
  QuestionRecord,
  UserSettings,
} from '../types';
import {
  startInterviewSession,
  transcribeAudioBlob,
  evaluateAnswer,
  fetchNextQuestion,
  endInterviewSession,
  fetchInterviewHistory,
} from '../services/api';
import { audioService } from '../services/audio';

export type AppView = 'landing' | 'setup' | 'room' | 'feedback' | 'summary' | 'history' | 'settings';

interface InterviewContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  session: InterviewSession | null;
  currentQuestion: QuestionRecord | null;
  avatarState: AvatarState;
  setAvatarState: (state: AvatarState) => void;

  // Recording & Voice Interaction
  isRecording: boolean;
  recordingSeconds: number;
  countdownSeconds: number | null;
  isTranscribing: boolean;
  transcribedText: string;
  setTranscribedText: (text: string) => void;
  audioError: string | null;

  // Audio Playback
  isPlayingTts: boolean;
  playCurrentQuestionAudio: () => void;
  playFeedbackAudio: () => void;
  stopAudioPlayback: () => void;

  // Controls
  startRecordingManual: () => void;
  finishAnswerManual: () => void;
  submitAnswerForEvaluation: (overrideTranscript?: string) => Promise<void>;
  proceedToNextQuestion: () => Promise<void>;
  exitInterview: () => void;
  startNewInterview: (config: InterviewConfig) => Promise<void>;

  // History & Settings
  history: InterviewSession[];
  refreshHistory: () => Promise<void>;
  selectedHistorySession: InterviewSession | null;
  setSelectedHistorySession: (session: InterviewSession | null) => void;
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  isLoading: boolean;
  loadingMessage: string;
}

const defaultSettings: UserSettings = {
  preferredVoice: 'Kore',
  micStartDelay: 10,
  autoSubmitAudio: true,
  aiStrictness: 'STANDARD',
  useBrowserTtsFallback: true,
};

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const InterviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionRecord | null>(null);
  const [avatarState, setAvatarState] = useState<AvatarState>('IDLE');

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [audioError, setAudioError] = useState<string | null>(null);

  // Audio Playback
  const [isPlayingTts, setIsPlayingTts] = useState(false);

  // Loading
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // History & Settings
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [selectedHistorySession, setSelectedHistorySession] = useState<InterviewSession | null>(null);
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('interview_coach_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  // MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  // Update Settings
  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('interview_coach_settings', JSON.stringify(updated));
      return updated;
    });
  };

  const refreshHistory = async () => {
    try {
      const data = await fetchInterviewHistory();
      setHistory(data);
    } catch (e) {
      console.warn('Failed to refresh interview history:', e);
    }
  };

  useEffect(() => {
    refreshHistory();
  }, []);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  /**
   * Helper to play audio (Question or Feedback) and manage AvatarState
   */
  const playQuestionTTS = (question: QuestionRecord) => {
    setAvatarState('SPEAKING');
    setIsPlayingTts(true);

    const onAudioEnd = () => {
      setIsPlayingTts(false);
      setAvatarState('IDLE');
      // Step 5: After question TTS finishes, start 10s countdown delay before mic activates
      startMicCountdown(settings.micStartDelay);
    };

    if (question.ttsAudioBase64) {
      audioService.playBase64Audio(question.ttsAudioBase64, 24000, onAudioEnd);
    } else {
      // Fallback speech synthesis
      audioService.speakTextFallback(question.questionText, settings.preferredVoice, onAudioEnd);
    }
  };

  const playCurrentQuestionAudio = () => {
    if (!currentQuestion) return;
    stopAudioPlayback();
    playQuestionTTS(currentQuestion);
  };

  const playFeedbackAudio = () => {
    if (!currentQuestion?.evaluation?.feedback) return;
    stopAudioPlayback();
    setAvatarState('SPEAKING');
    setIsPlayingTts(true);

    const onAudioEnd = () => {
      setIsPlayingTts(false);
      setAvatarState('IDLE');
    };

    if (currentQuestion.feedbackTtsAudioBase64) {
      audioService.playBase64Audio(currentQuestion.feedbackTtsAudioBase64, 24000, onAudioEnd);
    } else {
      audioService.speakTextFallback(currentQuestion.evaluation.feedback, settings.preferredVoice, onAudioEnd);
    }
  };

  const stopAudioPlayback = () => {
    audioService.stopAudio();
    setIsPlayingTts(false);
    if (avatarState === 'SPEAKING') {
      setAvatarState('IDLE');
    }
  };

  /**
   * Starts a countdown (e.g. 10s) before automatically enabling microphone recording
   */
  const startMicCountdown = (seconds: number) => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(seconds);

    let left = seconds;
    countdownTimerRef.current = window.setInterval(() => {
      left -= 1;
      setCountdownSeconds(left);
      if (left <= 0) {
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        setCountdownSeconds(null);
        startRecordingAuto();
      }
    }, 1000);
  };

  /**
   * Automatically starts audio recording via browser MediaRecorder API
   */
  const startRecordingAuto = async () => {
    setAudioError(null);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '',
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(250); // Record chunks every 250ms
      setIsRecording(true);
      setRecordingSeconds(0);
      setAvatarState('LISTENING');

      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Microphone access denied or unavailable:', err);
      setAudioError('Microphone permission denied or unavailable. You can type your response or try again.');
      setAvatarState('IDLE');
    }
  };

  const startRecordingManual = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(null);
    startRecordingAuto();
  };

  /**
   * Stops recording and sends recorded audio blob to backend STT service
   */
  const finishAnswerManual = async () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(null);

    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);

    if (mediaRecorderRef.current && isRecording) {
      setIsRecording(false);
      setAvatarState('THINKING');
      setIsTranscribing(true);

      const recorder = mediaRecorderRef.current;

      recorder.onstop = async () => {
        // Stop stream tracks
        recorder.stream.getTracks().forEach((track) => track.stop());

        const mimeType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

        try {
          // Call STT API
          const text = await transcribeAudioBlob(audioBlob);
          setTranscribedText(text);

          if (settings.autoSubmitAudio && text) {
            // Auto-submit or present to user
            await submitAnswerForEvaluation(text);
          } else {
            setIsTranscribing(false);
          }
        } catch (err: any) {
          console.error('STT Transcription error:', err);
          setAudioError('Failed to transcribe audio. Please review or edit your transcript manually.');
          setIsTranscribing(false);
          setAvatarState('IDLE');
        }
      };

      recorder.stop();
    }
  };

  /**
   * Starts a brand new interview from setup config
   */
  const startNewInterview = async (config: InterviewConfig) => {
    setIsLoading(true);
    setLoadingMessage('Setting up your AI interviewer...');
    setAudioError(null);
    setTranscribedText('');

    try {
      const { session: newSession, question } = await startInterviewSession(
        config,
        settings.preferredVoice
      );
      setSession(newSession);
      setCurrentQuestion(question);
      setCurrentView('room');
      setIsLoading(false);

      // Play Question #1 automatically via TTS
      playQuestionTTS(question);
    } catch (err: any) {
      console.error('Error starting new interview:', err);
      setAudioError(err.message || 'Failed to initialize interview room');
      setIsLoading(false);
    }
  };

  /**
   * Submits candidate transcript to backend LLM evaluation
   */
  const submitAnswerForEvaluation = async (overrideTranscript?: string) => {
    const textToSubmit = overrideTranscript !== undefined ? overrideTranscript : transcribedText;
    if (!session || !currentQuestion) return;

    setIsLoading(true);
    setLoadingMessage('AI is evaluating your answer against technical criteria...');
    setAvatarState('THINKING');

    try {
      const { session: updatedSession, question: updatedQ } = await evaluateAnswer(
        session.id,
        currentQuestion.id,
        textToSubmit || 'No response recorded',
        settings.preferredVoice
      );

      setSession(updatedSession);
      setCurrentQuestion(updatedQ);
      setIsLoading(false);
      setIsTranscribing(false);
      setCurrentView('feedback');

      // Automatically speak feedback TTS
      if (updatedQ.evaluation?.feedback) {
        setAvatarState('SPEAKING');
        setIsPlayingTts(true);
        const onFeedbackEnd = () => {
          setIsPlayingTts(false);
          setAvatarState('IDLE');
        };

        if (updatedQ.feedbackTtsAudioBase64) {
          audioService.playBase64Audio(updatedQ.feedbackTtsAudioBase64, 24000, onFeedbackEnd);
        } else {
          audioService.speakTextFallback(updatedQ.evaluation.feedback, settings.preferredVoice, onFeedbackEnd);
        }
      } else {
        setAvatarState('IDLE');
      }
    } catch (err: any) {
      console.error('Error evaluating answer:', err);
      setAudioError(err.message || 'Error evaluating your answer. Please retry.');
      setIsLoading(false);
      setIsTranscribing(false);
      setAvatarState('IDLE');
    }
  };

  /**
   * Advances to next question or follow-up question, or ends interview if complete
   */
  const proceedToNextQuestion = async () => {
    if (!session) return;
    stopAudioPlayback();

    setIsLoading(true);
    setLoadingMessage('Generating next technical question...');
    setAvatarState('THINKING');
    setTranscribedText('');

    try {
      const { session: updatedSession, nextQuestion, isCompleted } = await fetchNextQuestion(
        session.id,
        settings.preferredVoice
      );

      setSession(updatedSession);

      if (isCompleted || !nextQuestion) {
        setIsLoading(false);
        setAvatarState('IDLE');
        setCurrentView('summary');
        await refreshHistory();
      } else {
        setCurrentQuestion(nextQuestion);
        setCurrentView('room');
        setIsLoading(false);

        // Play TTS audio for next question
        playQuestionTTS(nextQuestion);
      }
    } catch (err: any) {
      console.error('Error proceeding to next question:', err);
      setAudioError(err.message || 'Failed to load next question');
      setIsLoading(false);
      setAvatarState('IDLE');
    }
  };

  /**
   * Exits current interview session
   */
  const exitInterview = async () => {
    stopAudioPlayback();
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);

    if (session && session.status !== 'COMPLETED') {
      try {
        await endInterviewSession(session.id);
        await refreshHistory();
      } catch (e) {
        // ignore
      }
    }

    setSession(null);
    setCurrentQuestion(null);
    setAvatarState('IDLE');
    setCurrentView('landing');
  };

  return (
    <InterviewContext.Provider
      value={{
        currentView,
        setCurrentView,
        session,
        currentQuestion,
        avatarState,
        setAvatarState,
        isRecording,
        recordingSeconds,
        countdownSeconds,
        isTranscribing,
        transcribedText,
        setTranscribedText,
        audioError,
        isPlayingTts,
        playCurrentQuestionAudio,
        playFeedbackAudio,
        stopAudioPlayback,
        startRecordingManual,
        finishAnswerManual,
        submitAnswerForEvaluation,
        proceedToNextQuestion,
        exitInterview,
        startNewInterview,
        history,
        refreshHistory,
        selectedHistorySession,
        setSelectedHistorySession,
        settings,
        updateSettings,
        isLoading,
        loadingMessage,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};
