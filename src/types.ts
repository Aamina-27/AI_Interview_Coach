/**
 * AI Interview Coach - Global Type Definitions
 */

export type InterviewRole =
  | 'Java Backend Developer'
  | 'Python Developer'
  | 'Full Stack Developer'
  | 'Data Analyst'
  | 'Data Scientist'
  | 'Machine Learning Engineer'
  | 'Software Engineer';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type InterviewType = 'Technical' | 'Behavioral' | 'Mixed';

export type AvatarState = 'IDLE' | 'LISTENING' | 'SPEAKING' | 'THINKING';

export type NextAction = 'follow_up' | 'next_question' | 'end_interview';

export interface InterviewConfig {
  role: InterviewRole;
  experienceLevel: ExperienceLevel;
  interviewType: InterviewType;
  totalQuestions: number;
  focusAreas: string[];
  micDelaySeconds: number; // default 10s
}

export interface EvaluationResult {
  clarity: number; // 1-3
  technical_depth: number; // 1-3
  relevance: number; // 1-3
  overall: number; // 1-10
  strengths: string[];
  weaknesses: string[];
  feedback: string;
  suggested_improvement: string;
  next_action: NextAction;
}

export interface QuestionRecord {
  id: string;
  interviewId: string;
  questionNumber: number;
  questionText: string;
  isFollowUp?: boolean;
  parentQuestionId?: string;
  answerTranscript?: string;
  audioDurationSeconds?: number;
  evaluation?: EvaluationResult;
  timestamp: string;
  ttsAudioBase64?: string; // Optional pre-rendered TTS audio
  feedbackTtsAudioBase64?: string;
}

export interface InterviewSession {
  id: string;
  config: InterviewConfig;
  startTime: string;
  endTime?: string;
  status: 'SETUP' | 'IN_PROGRESS' | 'EVALUATING' | 'COMPLETED';
  questions: QuestionRecord[];
  currentQuestionIndex: number;
  totalScore?: number;
  summary?: InterviewSummaryData;
}

export interface InterviewSummaryData {
  overallScore: number; // 0-100
  clarityScorePercentage: number;
  technicalScorePercentage: number;
  relevanceScorePercentage: number;
  strongestAreas: string[];
  areasToImprove: string[];
  struggledQuestions: Array<{
    question: string;
    answer: string;
    feedback: string;
    score: number;
  }>;
  recommendedTopics: string[];
  totalDurationMinutes: number;
}

export interface UserSettings {
  preferredVoice: string; // 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
  micStartDelay: number; // seconds (5-15)
  autoSubmitAudio: boolean;
  aiStrictness: 'LENIENT' | 'STANDARD' | 'RIGOROUS';
  useBrowserTtsFallback: boolean;
}
