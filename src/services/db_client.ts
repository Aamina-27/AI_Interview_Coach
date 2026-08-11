/**
 * AI Interview Coach - Supabase Database Client Service
 * Enforces Row-Level Security (RLS) and handles user data persistence.
 */
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { InterviewSession, QuestionRecord, UserSettings } from '../types';

/**
 * Saves a new interview session record
 */
export async function saveInterviewToDb(session: InterviewSession, userId: string): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const { error } = await supabase.from('interviews').insert([
      {
        id: session.id,
        user_id: userId,
        target_role: session.config.role,
        experience_level: session.config.experienceLevel,
        interview_type: session.config.interviewType,
        question_count: session.config.totalQuestions,
        start_time: session.startTime,
        status: 'in_progress',
      },
    ]);

    if (error) {
      console.warn('Notice saving interview record to Supabase:', error.message || error);
      return false;
    }
    return true;
  } catch (err: any) {
    console.warn('Failed to save interview to Supabase:', err?.message || err);
    return false;
  }
}

/**
 * Saves an interview question
 */
export async function saveQuestionToDb(question: QuestionRecord): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  try {
    const { error } = await supabase.from('interview_questions').insert([
      {
        id: question.id,
        interview_id: question.interviewId,
        question_number: question.questionNumber,
        question_text: question.questionText,
        question_type: question.isFollowUp ? 'follow_up' : 'standard',
        created_at: question.timestamp || new Date().toISOString(),
      },
    ]);

    if (error) {
      console.warn('Notice saving question to Supabase:', error.message || error);
      return false;
    }
    return true;
  } catch (err: any) {
    console.warn('Failed to save question to Supabase:', err?.message || err);
    return false;
  }
}

/**
 * Saves a candidate response and evaluation
 */
export async function saveResponseToDb(
  questionId: string,
  userId: string,
  question: QuestionRecord
): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const evalData = question.evaluation;
    const { error } = await supabase.from('interview_responses').insert([
      {
        id: crypto.randomUUID(),
        question_id: questionId,
        user_id: userId,
        transcript: question.answerTranscript || '',
        clarity_score: evalData?.clarity || 0,
        technical_depth_score: evalData?.technical_depth || 0,
        relevance_score: evalData?.relevance || 0,
        overall_score: evalData?.overall || 0,
        feedback: evalData?.feedback || '',
        strengths: evalData?.strengths || [],
        weaknesses: evalData?.weaknesses || [],
        suggested_improvement: evalData?.suggested_improvement || '',
        next_action: evalData?.next_action || 'next_question',
      },
    ]);

    if (error) {
      console.warn('Notice saving response to Supabase:', error.message || error);
      return false;
    }
    return true;
  } catch (err: any) {
    console.warn('Failed to save response to Supabase:', err?.message || err);
    return false;
  }
}

/**
 * Updates completed interview details
 */
export async function updateInterviewCompletionInDb(
  sessionId: string,
  userId: string,
  overallScore: number
): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const { error } = await supabase
      .from('interviews')
      .update({
        end_time: new Date().toISOString(),
        overall_score: overallScore,
        status: 'completed',
      })
      .eq('id', sessionId)
      .eq('user_id', userId);

    if (error) {
      console.warn('Notice updating interview completion in Supabase:', error.message || error);
      return false;
    }
    return true;
  } catch (err: any) {
    console.warn('Failed to update interview in Supabase:', err?.message || err);
    return false;
  }
}

/**
 * Fetches all interviews owned by the authenticated user
 */
export async function fetchUserInterviewsFromDb(userId: string): Promise<InterviewSession[]> {
  if (!isSupabaseConfigured || !userId) return [];

  try {
    const { data: interviewsData, error } = await supabase
      .from('interviews')
      .select(`
        *,
        interview_questions (
          *,
          interview_responses (*)
        )
      `)
      .eq('user_id', userId)
      .order('start_time', { ascending: false });

    if (error || !interviewsData) {
      // Fallback query if joined query fails or tables lack relationship cache
      const { data: simpleInterviews, error: simpleErr } = await supabase
        .from('interviews')
        .select('*')
        .eq('user_id', userId)
        .order('start_time', { ascending: false });

      if (simpleErr || !simpleInterviews) {
        console.warn('Notice fetching user interviews from Supabase:', error?.message || simpleErr?.message);
        return [];
      }

      return simpleInterviews.map((inv: any) => ({
        id: inv.id,
        userId: inv.user_id,
        config: {
          role: inv.target_role,
          experienceLevel: inv.experience_level,
          interviewType: inv.interview_type,
          totalQuestions: inv.question_count,
          focusAreas: [],
          micDelaySeconds: 10,
        },
        startTime: inv.start_time,
        endTime: inv.end_time,
        status: inv.status === 'completed' ? 'COMPLETED' : 'IN_PROGRESS',
        questions: [],
        currentQuestionIndex: 0,
        totalScore: inv.overall_score || 0,
      }));
    }

    // Map Supabase rows to InterviewSession objects
    return interviewsData.map((inv: any) => {
      const questions: QuestionRecord[] = (inv.interview_questions || [])
        .sort((a: any, b: any) => (a.question_number || 0) - (b.question_number || 0))
        .map((q: any) => {
          const resp = q.interview_responses && q.interview_responses[0];
          return {
            id: q.id,
            interviewId: q.interview_id,
            questionNumber: q.question_number,
            questionText: q.question_text,
            isFollowUp: q.question_type === 'follow_up',
            answerTranscript: resp?.transcript || '',
            timestamp: q.created_at,
            evaluation: resp
              ? {
                  clarity: resp.clarity_score,
                  technical_depth: resp.technical_depth_score,
                  relevance: resp.relevance_score,
                  overall: resp.overall_score,
                  strengths: resp.strengths || [],
                  weaknesses: resp.weaknesses || [],
                  feedback: resp.feedback || '',
                  suggested_improvement: resp.suggested_improvement || '',
                  next_action: resp.next_action || 'next_question',
                }
              : undefined,
          };
        });

      return {
        id: inv.id,
        userId: inv.user_id,
        config: {
          role: inv.target_role,
          experienceLevel: inv.experience_level,
          interviewType: inv.interview_type,
          totalQuestions: inv.question_count,
          focusAreas: [],
          micDelaySeconds: 10,
        },
        startTime: inv.start_time,
        endTime: inv.end_time,
        status: inv.status === 'completed' ? 'COMPLETED' : 'IN_PROGRESS',
        questions,
        currentQuestionIndex: questions.length > 0 ? questions.length - 1 : 0,
        totalScore: inv.overall_score || 0,
      };
    });
  } catch (err: any) {
    console.warn('Failed to fetch interviews from Supabase:', err?.message || err);
    return [];
  }
}

/**
 * Saves user settings
 */
export async function saveUserSettingsToDb(userId: string, settings: UserSettings): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const { error } = await supabase.from('user_settings').upsert([
      {
        user_id: userId,
        tts_voice: settings.preferredVoice,
        microphone_delay: settings.micStartDelay,
        evaluation_strictness: settings.aiStrictness,
        updated_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.warn('Notice saving user settings to Supabase:', error.message || error);
      return false;
    }
    return true;
  } catch (err: any) {
    console.warn('Failed to save settings:', err?.message || err);
    return false;
  }
}

/**
 * Restores user settings
 */
export async function fetchUserSettingsFromDb(userId: string): Promise<Partial<UserSettings> | null> {
  if (!isSupabaseConfigured || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) return null;

    return {
      preferredVoice: data.tts_voice || 'Kore',
      micStartDelay: data.microphone_delay || 10,
      aiStrictness: data.evaluation_strictness || 'STANDARD',
    };
  } catch (err: any) {
    console.warn('Failed to fetch user settings:', err?.message || err);
    return null;
  }
}
