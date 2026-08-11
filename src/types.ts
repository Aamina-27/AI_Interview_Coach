/**
 * AI Interview Coach - Global Type Definitions
 */

export type InterviewRole = string;

export type InterviewMode = 'standard' | 'targeted' | 'weak_areas';

export type AppView =
  | 'landing'
  | 'setup'
  | 'room'
  | 'feedback'
  | 'summary'
  | 'history'
  | 'progress'
  | 'settings'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'profile'
  | 'detail';

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  preferred_role?: string;
  created_at: string;
}

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type InterviewType = 'Technical' | 'Behavioral' | 'Mixed';

export type AvatarState = 'IDLE' | 'LISTENING' | 'SPEAKING' | 'THINKING';

export type NextAction = 'follow_up' | 'next_question' | 'end_interview';

export interface CandidateProject {
  name: string;
  technologies: string[];
  description: string;
}

export interface ExtractedJd {
  role?: string;
  requiredSkills?: string[];
  preferredSkills?: string[];
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  cloudPlatforms?: string[];
  responsibilities?: string[];
  importantKeywords?: string[];
}

export interface ExtractedResume {
  candidateName?: string;
  skills?: string[];
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  tools?: string[];
  projects?: CandidateProject[] | string[];
  experience?: string[] | string;
  certifications?: string[];
  achievements?: string[];
}

export interface TargetingProfile {
  targetRole: string;
  jdRequirements: string[];
  candidateSkills: string[];
  candidateProjects: CandidateProject[];
  candidateExperience: string[];
  overlap: string[];
  jobGaps: string[];
  resumeSpecificTopics: string[];
}

export type QuestionSourceType =
  | 'resume_project'
  | 'resume_experience'
  | 'resume_skill'
  | 'jd_requirement'
  | 'resume_jd_overlap'
  | 'skill_gap'
  | 'adaptive_follow_up'
  | 'standard';

export interface QuestionMetadata {
  source: QuestionSourceType;
  sourceReference?: string;
  topic?: string;
  jdRequirement?: string;
}

export interface InterviewConfig {
  role: InterviewRole;
  experienceLevel: ExperienceLevel;
  interviewType: InterviewType;
  totalQuestions: number;
  focusAreas: string[];
  micDelaySeconds: number; // default 10s
  mode?: InterviewMode;
  jobDescription?: string;
  extractedJd?: ExtractedJd;
  resumeText?: string;
  extractedResume?: ExtractedResume;
  targetingProfile?: TargetingProfile;
  weakTopicsToPractice?: string[];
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
  metadata?: QuestionMetadata;
}

export interface InterviewSession {
  id: string;
  userId?: string;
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
