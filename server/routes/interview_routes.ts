/**
 * AI Interview Coach - Express Route Handlers
 */
import { Router, Request, Response } from 'express';
import { interviewService } from '../services/interview_service';
import { ttsService } from '../services/tts_service';

const router = Router();

/**
 * POST /api/interview/start
 * Starts a new interview session and returns initial question + TTS audio
 */
router.post('/start', async (req: Request, res: Response): Promise<void> => {
  try {
    const { config, voiceName } = req.body;
    if (!config || !config.role) {
      res.status(400).json({ error: 'Interview config with role is required' });
      return;
    }

    const result = await interviewService.startInterview(config, voiceName || 'Kore');
    res.json({
      success: true,
      sessionId: result.session.id,
      session: result.session,
      question: result.firstQuestion,
    });
  } catch (error: any) {
    console.error('Error starting interview:', error);
    res.status(500).json({ error: error.message || 'Failed to start interview' });
  }
});

/**
 * POST /api/interview/transcribe
 * Converts candidate's recorded audio base64 blob into text
 */
router.post('/transcribe', async (req: Request, res: Response): Promise<void> => {
  try {
    const { audioBase64, mimeType } = req.body;
    if (!audioBase64) {
      res.status(400).json({ error: 'Audio data base64 is required' });
      return;
    }

    const transcript = await interviewService.transcribeCandidateAudio(audioBase64, mimeType);
    res.json({
      success: true,
      transcript,
    });
  } catch (error: any) {
    console.error('Error transcribing audio:', error);
    res.status(500).json({ error: error.message || 'Failed to transcribe audio' });
  }
});

/**
 * POST /api/interview/evaluate
 * Evaluates candidate answer, returns structured feedback JSON + feedback TTS audio
 */
router.post('/evaluate', async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId, questionId, answerTranscript, voiceName } = req.body;
    if (!interviewId || !questionId) {
      res.status(400).json({ error: 'interviewId and questionId are required' });
      return;
    }

    const result = await interviewService.evaluateCurrentQuestion(
      interviewId,
      questionId,
      answerTranscript || '',
      voiceName || 'Kore'
    );

    res.json({
      success: true,
      session: result.session,
      question: result.updatedQuestion,
      evaluation: result.updatedQuestion.evaluation,
    });
  } catch (error: any) {
    console.error('Error evaluating answer:', error);
    res.status(500).json({ error: error.message || 'Failed to evaluate answer' });
  }
});

/**
 * POST /api/interview/next
 * Requests next question or follow-up question
 */
router.post('/next', async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId, voiceName } = req.body;
    if (!interviewId) {
      res.status(400).json({ error: 'interviewId is required' });
      return;
    }

    const result = await interviewService.getNextQuestion(interviewId, voiceName || 'Kore');
    res.json({
      success: true,
      session: result.session,
      nextQuestion: result.nextQuestion,
      isCompleted: result.nextQuestion === null,
    });
  } catch (error: any) {
    console.error('Error getting next question:', error);
    res.status(500).json({ error: error.message || 'Failed to get next question' });
  }
});

/**
 * POST /api/interview/end
 * Concludes the interview session early or on completion
 */
router.post('/end', async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId } = req.body;
    if (!interviewId) {
      res.status(400).json({ error: 'interviewId is required' });
      return;
    }

    const result = await interviewService.endInterview(interviewId);
    res.json({
      success: true,
      session: result.session,
      summary: result.session.summary,
    });
  } catch (error: any) {
    console.error('Error ending interview:', error);
    res.status(500).json({ error: error.message || 'Failed to end interview' });
  }
});

/**
 * POST /api/interview/tts
 * On-demand TTS generation
 */
router.post('/tts', async (req: Request, res: Response): Promise<void> => {
  try {
    const { text, voiceName } = req.body;
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }

    const ttsResult = await ttsService.synthesizeSpeech(text, voiceName || 'Kore');
    res.json({
      success: true,
      audioBase64: ttsResult.audioBase64,
      mimeType: ttsResult.mimeType,
    });
  } catch (error: any) {
    console.error('Error synthesizing TTS:', error);
    res.status(500).json({ error: error.message || 'Failed to synthesize speech' });
  }
});

/**
 * GET /api/interview/history
 * Returns list of past interview sessions
 */
router.get('/history', (req: Request, res: Response): void => {
  try {
    const history = interviewService.getHistory();
    res.json({
      success: true,
      history,
    });
  } catch (error: any) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch history' });
  }
});

/**
 * GET /api/interview/:id
 * Returns single interview session details
 */
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const session = interviewService.getInterviewById(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Interview not found' });
      return;
    }
    res.json({
      success: true,
      session,
    });
  } catch (error: any) {
    console.error('Error fetching interview:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch interview' });
  }
});

export default router;
