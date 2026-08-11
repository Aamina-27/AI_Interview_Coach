/**
 * AI Interview Coach - Central State Context with DB Persistence & Auth Integration
 */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  AppView,
  AvatarState,
  InterviewConfig,
  InterviewSession,
  QuestionRecord,
  UserSettings,
} from '../types';
import { useAuth } from './AuthContext';
import {
  startInterviewSession,
  transcribeAudioBlob,
  evaluateAnswer,
  fetchNextQuestion,
  endInterviewSession,
  fetchInterviewHistory,
  requestTtsAudio,
} from '../services/api';
import {
  saveInterviewToDb,
  saveQuestionToDb,
  saveResponseToDb,
  updateInterviewCompletionInDb,
  fetchUserInterviewsFromDb,
  fetchUserSettingsFromDb,
} from '../services/db_client';
import { audioService } from '../services/audio';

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
  const { user, isAuthenticated } = useAuth();

  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [session, setSession] = useState<InterviewSession | null>(() => {
    try {
      const savedSession = localStorage.getItem('interview_coach_active_session');
      return savedSession ? JSON.parse(savedSession) : null;
    } catch {
      return null;
    }
  });
  const [currentQuestion, setCurrentQuestion] = useState<QuestionRecord | null>(() => {
    try {
      const savedQ = localStorage.getItem('interview_coach_active_question');
      return savedQ ? JSON.parse(savedQ) : null;
    } catch {
      return null;
    }
  });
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

  // Persist Active Session to LocalStorage for recovery on refresh
  useEffect(() => {
    if (session) {
      localStorage.setItem('interview_coach_active_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('interview_coach_active_session');
    }
  }, [session]);

  useEffect(() => {
    if (currentQuestion) {
      localStorage.setItem('interview_coach_active_question', JSON.stringify(currentQuestion));
    } else {
      localStorage.removeItem('interview_coach_active_question');
    }
  }, [currentQuestion]);

  // Load User Settings from DB on login
  useEffect(() => {
    if (user) {
      fetchUserSettingsFromDb(user.id).then((savedDbSettings) => {
        if (savedDbSettings) {
          setSettings((prev) => ({ ...prev, ...savedDbSettings }));
        }
      });
    }
  }, [user]);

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
      if (user) {
        const userInterviews = await fetchUserInterviewsFromDb(user.id);
        if (userInterviews.length > 0) {
          setHistory(userInterviews);
          return;
        }
      }
      const data = await fetchInterviewHistory();
      setHistory(data);
    } catch (e) {
      console.warn('Failed to refresh interview history:', e);
    }
  };

  useEffect(() => {
    refreshHistory();
  }, [user]);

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
  const playQuestionTTS = async (question: QuestionRecord) => {
    setAvatarState('SPEAKING');
    setIsPlayingTts(true);

    const onAudioEnd = () => {
      setIsPlayingTts(false);
      setAvatarState('IDLE');
      startMicCountdown(settings.micStartDelay);
    };

    if (question.ttsAudioBase64) {
      audioService.playBase64Audio(question.ttsAudioBase64, 24000, onAudioEnd);
      return;
    }

    // Try fetching audio asynchronously if it wasn't pre-attached
    try {
      const audioBase64 = await requestTtsAudio(question.questionText, settings.preferredVoice);
      if (audioBase64) {
        question.ttsAudioBase64 = audioBase64;
        audioService.playBase64Audio(audioBase64, 24000, onAudioEnd);
        return;
      }
    } catch {
      // ignore
    }

    audioService.speakTextFallback(question.questionText, settings.preferredVoice, onAudioEnd);
  };

  const playCurrentQuestionAudio = () => {
    if (!currentQuestion) return;
    stopAudioPlayback();
    playQuestionTTS(currentQuestion);
  };

  const playFeedbackAudio = async () => {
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
      return;
    }

    try {
      const audioBase64 = await requestTtsAudio(currentQuestion.evaluation.feedback, settings.preferredVoice);
      if (audioBase64) {
        currentQuestion.feedbackTtsAudioBase64 = audioBase64;
        audioService.playBase64Audio(audioBase64, 24000, onAudioEnd);
        return;
      }
    } catch {
      // ignore
    }

    audioService.speakTextFallback(currentQuestion.evaluation.feedback, settings.preferredVoice, onAudioEnd);
  };

  const stopAudioPlayback = () => {
    audioService.stopAudio();
    setIsPlayingTts(false);
    if (avatarState === 'SPEAKING') {
      setAvatarState('IDLE');
    }
  };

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

      mediaRecorder.start(250);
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
        recorder.stream.getTracks().forEach((track) => track.stop());

        const mimeType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

        try {
          const text = await transcribeAudioBlob(audioBlob);
          setTranscribedText(text);

          if (settings.autoSubmitAudio && text) {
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

  const startNewInterview = async (config: InterviewConfig) => {
    const clientT0 = performance.now();
    setIsLoading(true);
    setLoadingMessage('Setting up your AI interviewer...');
    setAudioError(null);
    setTranscribedText('');

    try {
      console.log('[PERF Client] Requesting new interview start...');
      const { session: newSession, question } = await startInterviewSession(
        config,
        settings.preferredVoice
      );

      // Non-blocking background database persistence
      if (user) {
        newSession.userId = user.id;
        saveInterviewToDb(newSession, user.id).catch((err) =>
          console.warn('[PERF DB] Supabase save interview background error:', err)
        );
        saveQuestionToDb(question).catch((err) =>
          console.warn('[PERF DB] Supabase save question background error:', err)
        );
      }

      setSession(newSession);
      setCurrentQuestion(question);
      setCurrentView('room');
      setIsLoading(false);

      const elapsed = (performance.now() - clientT0).toFixed(1);
      console.log(`[PERF Client] Start Interview -> First Question Visible in ${elapsed} ms`);

      playQuestionTTS(question);
    } catch (err: any) {
      console.error('Error starting new interview:', err);
      setAudioError(err.message || 'Failed to initialize interview room');
      setIsLoading(false);
    }
  };

  const submitAnswerForEvaluation = async (overrideTranscript?: string) => {
    const clientT0 = performance.now();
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

      // Non-blocking background database persistence
      if (user) {
        updatedQ.answerTranscript = textToSubmit;
        saveResponseToDb(updatedQ.id, user.id, updatedQ).catch((err) =>
          console.warn('[PERF DB] Supabase save response background error:', err)
        );
      }

      setSession(updatedSession);
      setCurrentQuestion(updatedQ);
      setIsLoading(false);
      setIsTranscribing(false);
      setCurrentView('feedback');

      const elapsed = (performance.now() - clientT0).toFixed(1);
      console.log(`[PERF Client] Answer Submitted -> Feedback Visible in ${elapsed} ms`);

      if (updatedQ.evaluation?.feedback) {
        playFeedbackAudio();
      } else {
        setAvatarState('IDLE');
      }
    } catch (err: any) {
      console.error('Error evaluating answer:', err);
      setAudioError(err.message || 'Error evaluating your answer.');
      setIsLoading(false);
      setIsTranscribing(false);
      setAvatarState('IDLE');
    }
  };

  const proceedToNextQuestion = async () => {
    if (!session) return;
    const clientT0 = performance.now();
    stopAudioPlayback();

    setIsLoading(true);
    setLoadingMessage('Preparing next technical question...');
    setAvatarState('THINKING');
    setTranscribedText('');

    try {
      const { session: updatedSession, nextQuestion, isCompleted } = await fetchNextQuestion(
        session.id,
        settings.preferredVoice
      );

      // Non-blocking background database persistence
      if (user && nextQuestion) {
        saveQuestionToDb(nextQuestion).catch((err) =>
          console.warn('[PERF DB] Supabase save question background error:', err)
        );
      }

      setSession(updatedSession);

      if (isCompleted || !nextQuestion) {
        if (user) {
          const overall = updatedSession.summary?.overallScore || updatedSession.totalScore || 85;
          updateInterviewCompletionInDb(session.id, user.id, overall).catch((err) =>
            console.warn('[PERF DB] Supabase update interview completion background error:', err)
          );
        }

        setIsLoading(false);
        setAvatarState('IDLE');
        setCurrentView('summary');
        refreshHistory().catch(() => {});
      } else {
        setCurrentQuestion(nextQuestion);
        setCurrentView('room');
        setIsLoading(false);

        const elapsed = (performance.now() - clientT0).toFixed(1);
        console.log(`[PERF Client] Next Question Visible in ${elapsed} ms`);

        playQuestionTTS(nextQuestion);
      }
    } catch (err: any) {
      console.error('Error proceeding to next question:', err);
      setAudioError(err.message || 'Failed to load next question');
      setIsLoading(false);
      setAvatarState('IDLE');
    }
  };

  const exitInterview = async () => {
    stopAudioPlayback();
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);

    if (session && session.status !== 'COMPLETED') {
      try {
        await endInterviewSession(session.id);
        if (user) {
          await updateInterviewCompletionInDb(session.id, user.id, session.totalScore || 70);
        }
        await refreshHistory();
      } catch (e) {
        // ignore
      }
    }

    setSession(null);
    setCurrentQuestion(null);
    setAvatarState('IDLE');
    localStorage.removeItem('interview_coach_active_session');
    localStorage.removeItem('interview_coach_active_question');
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
