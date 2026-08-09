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
  /**
   * Starts a new interview session and generates Question #1 with TTS audio.
   */
  async startInterview(config: InterviewConfig, voiceName = 'Kore'): Promise<{
    session: InterviewSession;
    firstQuestion: QuestionRecord;
  }> {
    const sessionId = `int_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Generate Question #1
    const questionText = await llmService.generateQuestion(config, 1, []);

    // Generate TTS audio for initial question
    const ttsResult = await ttsService.synthesizeSpeech(questionText, voiceName);

    const firstQuestion: QuestionRecord = {
      id: `q_1_${Date.now()}`,
      interviewId: sessionId,
      questionNumber: 1,
      questionText,
      timestamp: new Date().toISOString(),
      ttsAudioBase64: ttsResult.audioBase64 || undefined,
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

    return { session: newSession, firstQuestion };
  }

  /**
   * Transcribes candidate audio into text via STT service.
   */
  async transcribeCandidateAudio(audioBase64: string, mimeType?: string): Promise<string> {
    return await sttService.transcribeAudio(audioBase64, mimeType);
  }

  /**
   * Evaluates the candidate's spoken answer to the current question,
   * generates structured feedback, TTS feedback audio, and determines the next step.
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

    // Generate TTS audio for feedback
    const feedbackTts = await ttsService.synthesizeSpeech(evaluation.feedback, voiceName);

    // Update question record
    const updatedQuestion: QuestionRecord = {
      ...currentQuestion,
      answerTranscript,
      evaluation,
      feedbackTtsAudioBase64: feedbackTts.audioBase64 || undefined,
    };

    session.questions[questionIndex] = updatedQuestion;
    session.status = evaluation.next_action === 'end_interview' || isLastQuestion ? 'EVALUATING' : 'IN_PROGRESS';

    dbService.saveInterview(session);

    return { session, updatedQuestion };
  }

  /**
   * Generates the next question or follow-up question depending on evaluation decision.
   */
  async getNextQuestion(
    interviewId: string,
    voiceName = 'Kore'
  ): Promise<{
    session: InterviewSession;
    nextQuestion: QuestionRecord | null;
  }> {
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
      return this.endInterview(interviewId);
    }

    let newQuestionText = '';
    let isFollowUp = false;

    if (lastEvaluation?.next_action === 'follow_up') {
      isFollowUp = true;
      newQuestionText = await llmService.generateFollowUp(
        session.config,
        lastQuestion.questionText,
        lastQuestion.answerTranscript || ''
      );
    } else {
      const nextNum = session.questions.filter((q) => !q.isFollowUp).length + 1;
      newQuestionText = await llmService.generateQuestion(
        session.config,
        nextNum,
        session.questions
      );
    }

    // Generate TTS audio for new question
    const ttsResult = await ttsService.synthesizeSpeech(newQuestionText, voiceName);

    const questionNumber = session.questions.length + 1;
    const newQuestion: QuestionRecord = {
      id: `q_${questionNumber}_${Date.now()}`,
      interviewId: session.id,
      questionNumber,
      questionText: newQuestionText,
      isFollowUp,
      parentQuestionId: isFollowUp ? lastQuestion.id : undefined,
      timestamp: new Date().toISOString(),
      ttsAudioBase64: ttsResult.audioBase64 || undefined,
    };

    session.questions.push(newQuestion);
    session.currentQuestionIndex = session.questions.length - 1;
    session.status = 'IN_PROGRESS';

    dbService.saveInterview(session);

    return { session, nextQuestion: newQuestion };
  }

  /**
   * Concludes the interview, calculates full analytics summary.
   */
  async endInterview(interviewId: string): Promise<{
    session: InterviewSession;
    nextQuestion: null;
  }> {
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
