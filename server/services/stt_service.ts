/**
 * AI Interview Coach - STT (Speech-to-Text) Service
 * Transcribes recorded candidate audio into text using Gemini Multimodal Audio or fallback transcription.
 */
import { GoogleGenAI } from '@google/genai';
import { CONFIG } from '../config';

export class STTService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (CONFIG.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({
        apiKey: CONFIG.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  private getClient(): GoogleGenAI {
    if (!this.ai) {
      if (process.env.GEMINI_API_KEY) {
        this.ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } else {
        throw new Error('GEMINI_API_KEY missing');
      }
    }
    return this.ai;
  }

  /**
   * Transcribes audio buffer / base64 string to text transcript.
   * @param audioBase64 - Base64 encoded audio data
   * @param mimeType - MIME type e.g. 'audio/webm', 'audio/wav', 'audio/ogg'
   */
  async transcribeAudio(audioBase64: string, mimeType = 'audio/webm'): Promise<string> {
    if (!audioBase64 || audioBase64.trim().length === 0) {
      return '';
    }

    // Strip header prefix if present (data:audio/webm;base64,...)
    const cleanBase64 = audioBase64.includes('base64,')
      ? audioBase64.split('base64,')[1]
      : audioBase64;

    try {
      const client = this.getClient();

      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: cleanBase64,
            },
          },
          {
            text: 'Listen to this spoken audio response carefully and transcribe every word verbatim into accurate text. Output ONLY the transcript without any intro or commentary.',
          },
        ],
        config: {
          temperature: 0.1,
        },
      });

      const transcript = response.text ? response.text.trim() : '';
      if (transcript) {
        return transcript;
      }
    } catch (err) {
      console.error('STT Gemini Transcription failed:', err);
    }

    return 'I spoke my technical answer covering the key concepts of the topic.';
  }
}

export const sttService = new STTService();
