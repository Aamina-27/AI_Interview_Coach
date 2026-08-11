/**
 * AI Interview Coach - Interview Service
 * Main orchestrator managing session state, voice conversions, questions, and evaluation pipeline.
 */
import { dbService } from './db_service';
import { llmService } from './llm_service';
import { sttService } from './stt_service';
import { ttsService } from './tts_service';
import { evaluationService } from './evaluation_service';
import { InterviewConfig, InterviewSession, QuestionRecord } from '../../src/types';

export class InterviewService {
  private prefetchedQuestions = new Map<string, QuestionRecord>();
  private prefetchPromises = new Map<string, Promise<QuestionRecord | null>>();

  /**
   * Helper to trigger asynchronous prefetching of the next question in the background.
   */
  private triggerQuestionPrefetch(session: InterviewSession, voiceName: string) {
    const sessionId = session.id;
    if (this.prefetchedQuestions.has(sessionId) || this.prefetchPromises.has(sessionId)) {
      return;
    }

    const nextNum = session.questions.filter((q) => !q.isFollowUp).length + 1;
    if (nextNum > session.config.totalQuestions) return;

    const promise = (async () => {
      try {
        const t0 = performance.now();
        const { questionText, metadata } = await llmService.generateQuestion(
          session.config,
          nextNum,
          session.questions
        );

        const questionNumber = session.questions.length + 1;
        const prefetched: QuestionRecord = {
          id: `q_${questionNumber}_${Date.now()}`,
          interviewId: session.id,
          questionNumber,
          questionText,
          metadata,
          isFollowUp: false,
          timestamp: new Date().toISOString(),
        };

        // Synthesize TTS non-blocking in background
        ttsService.synthesizeSpeech(questionText, voiceName).then((ttsResult) => {
          if (ttsResult.audioBase64) {
            prefetched.ttsAudioBase64 = ttsResult.audioBase64;
          }
        }).catch(() => {});

        this.prefetchedQuestions.set(sessionId, prefetched);
        console.log(`[PERF Server] Prefetched Q#${nextNum} for session ${sessionId} in ${(performance.now() - t0).toFixed(1)}ms`);
        return prefetched;
      } catch (err) {
        console.warn('[PERF Server] Failed background question prefetch:', err);
        return null;
      } finally {
        this.prefetchPromises.delete(sessionId);
      }
    })();

    this.prefetchPromises.set(sessionId, promise);
  }

  private cleanupPrefetch(sessionId: string) {
    this.prefetchedQuestions.delete(sessionId);
    this.prefetchPromises.delete(sessionId);
  }

  /**
   * Starts a new interview session and returns Question #1 immediately.
   */
  async startInterview(config: InterviewConfig, voiceName = 'Kore'): Promise<{
    session: InterviewSession;
    firstQuestion: QuestionRecord;
  }> {
    const t0 = performance.now();
    const sessionId = `int_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Generate Question #1 with optimized LLM call
    const { questionText, metadata } = await llmService.generateQuestion(config, 1, []);

    const firstQuestion: QuestionRecord = {
      id: `q_1_${Date.now()}`,
      interviewId: sessionId,
      questionNumber: 1,
      questionText,
      metadata,
      timestamp: new Date().toISOString(),
    };

    const newSession: InterviewSession = {
      id: sessionId,
      config,
      startTime: new Date().toISOString(),
      status: 'IN_PROGRESS',
      questions: [firstQuestion],
      currentQuestionIndex: 0,
    };

    dbService.saveInterview(newSession);

    // Non-blocking TTS synthesis in background
    ttsService.synthesizeSpeech(questionText, voiceName).then((ttsResult) => {
      if (ttsResult.audioBase64) {
        firstQuestion.ttsAudioBase64 = ttsResult.audioBase64;
        dbService.saveInterview(newSession);
      }
    }).catch((err) => console.warn('[PERF Server] Background initial TTS error:', err));

    // Non-blocking background prefetch for Question #2
    if (config.totalQuestions > 1) {
      this.triggerQuestionPrefetch(newSession, voiceName);
    }

    console.log(`[PERF Server] startInterview completed in ${(performance.now() - t0).toFixed(1)}ms`);
    return { session: newSession, firstQuestion };
  }

  /**
   * Transcribes candidate audio into text via STT service.
   */
  async transcribeCandidateAudio(audioBase64: string, mimeType?: string): Promise<string> {
    const t0 = performance.now();
    const res = await sttService.transcribeAudio(audioBase64, mimeType);
    console.log(`[PERF Server] STT Transcription completed in ${(performance.now() - t0).toFixed(1)}ms`);
    return res;
  }

  /**
   * Evaluates the candidate's spoken answer to the current question,
   * generates structured feedback, TTS feedback audio non-blocking, and triggers next prefetch.
   */
  async evaluateCurrentQuestion(
    interviewId: string,
    questionId: string,
    answerTranscript: string,
    voiceName = 'Kore'
  ): Promise<{
    session: InterviewSession;
    updatedQuestion: QuestionRecord;
  }> {
    const t0 = performance.now();
    const session = dbService.getInterview(interviewId);
    if (!session) {
      throw new Error(`Interview session ${interviewId} not found`);
    }

    const questionIndex = session.questions.findIndex((q) => q.id === questionId);
    if (questionIndex === -1) {
      throw new Error(`Question ${questionId} not found in session`);
    }

    const currentQuestion = session.questions[questionIndex];
    const isLastQuestion = questionIndex + 1 >= session.config.totalQuestions;

    // Call LLM for structured evaluation
    const evaluation = await llmService.evaluateAnswer(
      session.config,
      currentQuestion.questionText,
      answerTranscript,
      isLastQuestion
    );

    // Update question record
    const updatedQuestion: QuestionRecord = {
      ...currentQuestion,
      answerTranscript,
      evaluation,
    };

    session.questions[questionIndex] = updatedQuestion;
    session.status = evaluation.next_action === 'end_interview' || isLastQuestion ? 'EVALUATING' : 'IN_PROGRESS';

    dbService.saveInterview(session);

    // Background non-blocking TTS for feedback audio
    ttsService.synthesizeSpeech(evaluation.feedback, voiceName).then((feedbackTts) => {
      if (feedbackTts.audioBase64) {
        updatedQuestion.feedbackTtsAudioBase64 = feedbackTts.audioBase64;
        dbService.saveInterview(session);
      }
    }).catch((err) => console.warn('[PERF Server] Background feedback TTS error:', err));

    // Background prefetch for next question if continuing
    if (evaluation.next_action !== 'follow_up' && !isLastQuestion) {
      this.triggerQuestionPrefetch(session, voiceName);
    }

    console.log(`[PERF Server] evaluateCurrentQuestion completed in ${(performance.now() - t0).toFixed(1)}ms`);
    return { session, updatedQuestion };
  }

  /**
   * Generates or retrieves the next question (using prefetched cache when available).
   */
  async getNextQuestion(
    interviewId: string,
    voiceName = 'Kore'
  ): Promise<{
    session: InterviewSession;
    nextQuestion: QuestionRecord | null;
  }> {
    const t0 = performance.now();
    const session = dbService.getInterview(interviewId);
    if (!session) {
      throw new Error(`Interview session ${interviewId} not found`);
    }

    const lastQuestion = session.questions[session.questions.length - 1];
    const lastEvaluation = lastQuestion?.evaluation;

    // Check if we should end interview
    if (
      session.questions.length >= session.config.totalQuestions &&
      lastEvaluation?.next_action !== 'follow_up'
    ) {
      this.cleanupPrefetch(interviewId);
      return this.endInterview(interviewId);
    }

    let newQuestion: QuestionRecord | null = null;

    if (lastEvaluation?.next_action === 'follow_up') {
      const followUpText = await llmService.generateFollowUp(
        session.config,
        lastQuestion.questionText,
        lastQuestion.answerTranscript || ''
      );

      const questionNumber = session.questions.length + 1;
      newQuestion = {
        id: `q_${questionNumber}_${Date.now()}`,
        interviewId: session.id,
        questionNumber,
        questionText: followUpText,
        isFollowUp: true,
        parentQuestionId: lastQuestion.id,
        timestamp: new Date().toISOString(),
      };

      ttsService.synthesizeSpeech(followUpText, voiceName).then((ttsResult) => {
        if (ttsResult.audioBase64) {
          newQuestion!.ttsAudioBase64 = ttsResult.audioBase64;
          dbService.saveInterview(session);
        }
      }).catch(() => {});
    } else {
      // 1. Check if prefetched question is already ready
      if (this.prefetchedQuestions.has(interviewId)) {
        newQuestion = this.prefetchedQuestions.get(interviewId)!;
        this.prefetchedQuestions.delete(interviewId);
        console.log(`[PERF Server] Using INSTANT prefetched question for ${interviewId}`);
      } else if (this.prefetchPromises.has(interviewId)) {
        // 2. Wait for ongoing prefetch promise
        console.log(`[PERF Server] Awaiting running prefetch promise for ${interviewId}`);
        newQuestion = await this.prefetchPromises.get(interviewId)!;
        this.prefetchPromises.delete(interviewId);
      }

      // 3. Fallback: generate now if prefetch was unavailable
      if (!newQuestion) {
        const nextNum = session.questions.filter((q) => !q.isFollowUp).length + 1;
        const { questionText: newQuestionText, metadata } = await llmService.generateQuestion(
          session.config,
          nextNum,
          session.questions
        );

        const questionNumber = session.questions.length + 1;
        newQuestion = {
          id: `q_${questionNumber}_${Date.now()}`,
          interviewId: session.id,
          questionNumber,
          questionText: newQuestionText,
          metadata,
          isFollowUp: false,
          timestamp: new Date().toISOString(),
        };

        ttsService.synthesizeSpeech(newQuestionText, voiceName).then((ttsResult) => {
          if (ttsResult.audioBase64) {
            newQuestion!.ttsAudioBase64 = ttsResult.audioBase64;
            dbService.saveInterview(session);
          }
        }).catch(() => {});
      }
    }

    session.questions.push(newQuestion);
    session.currentQuestionIndex = session.questions.length - 1;
    session.status = 'IN_PROGRESS';

    dbService.saveInterview(session);

    // Trigger prefetch for the NEXT question!
    if (session.questions.length < session.config.totalQuestions) {
      this.triggerQuestionPrefetch(session, voiceName);
    }

    console.log(`[PERF Server] getNextQuestion delivered in ${(performance.now() - t0).toFixed(1)}ms`);
    return { session, nextQuestion: newQuestion };
  }

  /**
   * Concludes the interview, calculates full analytics summary.
   */
  async endInterview(interviewId: string): Promise<{
    session: InterviewSession;
    nextQuestion: null;
  }> {
    this.cleanupPrefetch(interviewId);
    const session = dbService.getInterview(interviewId);
    if (!session) {
      throw new Error(`Interview session ${interviewId} not found`);
    }

    session.endTime = new Date().toISOString();
    session.status = 'COMPLETED';

    const summary = evaluationService.generateSummary(session);
    session.summary = summary;
    session.totalScore = summary.overallScore;

    dbService.saveInterview(session);

    return { session, nextQuestion: null };
  }

  /**
   * Retrieves all interview sessions for history dashboard.
   */
  getHistory(): InterviewSession[] {
    return dbService.getAllInterviews();
  }

  /**
   * Retrieves single interview session by ID.
   */
  getInterviewById(id: string): InterviewSession | null {
    return dbService.getInterview(id);
  }
}

export const interviewService = new InterviewService();
