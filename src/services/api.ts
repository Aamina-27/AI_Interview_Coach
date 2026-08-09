/**
 * AI Interview Coach - Frontend API Client
 * Connects frontend React app to Express backend endpoints.
 */
import { InterviewConfig, InterviewSession, QuestionRecord, EvaluationResult, InterviewSummaryData } from '../types';

export async function startInterviewSession(
  config: InterviewConfig,
  voiceName = 'Kore'
): Promise<{ session: InterviewSession; question: QuestionRecord }> {
  const res = await fetch('/api/interview/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config, voiceName }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to start interview');
  }

  const data = await res.json();
  return { session: data.session, question: data.question };
}

export async function transcribeAudioBlob(
  audioBlob: Blob
): Promise<string> {
  // Convert blob to base64
  const arrayBuffer = await audioBlob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64Data = btoa(binary);

  const res = await fetch('/api/interview/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64: base64Data,
      mimeType: audioBlob.type || 'audio/webm',
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to transcribe audio');
  }

  const data = await res.json();
  return data.transcript || '';
}

export async function evaluateAnswer(
  interviewId: string,
  questionId: string,
  answerTranscript: string,
  voiceName = 'Kore'
): Promise<{ session: InterviewSession; question: QuestionRecord; evaluation: EvaluationResult }> {
  const res = await fetch('/api/interview/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      interviewId,
      questionId,
      answerTranscript,
      voiceName,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to evaluate answer');
  }

  const data = await res.json();
  return { session: data.session, question: data.question, evaluation: data.evaluation };
}

export async function fetchNextQuestion(
  interviewId: string,
  voiceName = 'Kore'
): Promise<{ session: InterviewSession; nextQuestion: QuestionRecord | null; isCompleted: boolean }> {
  const res = await fetch('/api/interview/next', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interviewId, voiceName }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch next question');
  }

  const data = await res.json();
  return { session: data.session, nextQuestion: data.nextQuestion, isCompleted: data.isCompleted };
}

export async function endInterviewSession(
  interviewId: string
): Promise<{ session: InterviewSession; summary: InterviewSummaryData }> {
  const res = await fetch('/api/interview/end', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interviewId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to end interview');
  }

  const data = await res.json();
  return { session: data.session, summary: data.summary };
}

export async function fetchInterviewHistory(): Promise<InterviewSession[]> {
  const res = await fetch('/api/interview/history');
  if (!res.ok) {
    throw new Error('Failed to fetch interview history');
  }
  const data = await res.json();
  return data.history || [];
}

export async function fetchInterviewById(id: string): Promise<InterviewSession> {
  const res = await fetch(`/api/interview/${id}`);
  if (!res.ok) {
    throw new Error('Interview session not found');
  }
  const data = await res.json();
  return data.session;
}

export async function requestTtsAudio(text: string, voiceName = 'Kore'): Promise<string | null> {
  try {
    const res = await fetch('/api/interview/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceName }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.audioBase64 || null;
  } catch (e) {
    return null;
  }
}
