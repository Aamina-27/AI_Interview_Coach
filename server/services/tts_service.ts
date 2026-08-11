/**
 * AI Interview Coach - TTS (Text-to-Speech) Service
 * Converts question text and feedback into spoken audio using Gemini TTS model.
 */
import { GoogleGenAI, Modality } from '@google/genai';
import { CONFIG } from '../config';

export class TTSService {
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
   * Synthesizes text into base64 audio with timeout.
   * @param text Text to speak
   * @param voiceName Prebuilt voice: 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir' | 'Charon'
   */
  async synthesizeSpeech(text: string, voiceName = 'Kore'): Promise<{ audioBase64: string | null; mimeType: string }> {
    if (!text || text.trim().length === 0) {
      return { audioBase64: null, mimeType: 'audio/pcm;rate=24000' };
    }

    const runSynthesis = async (): Promise<{ audioBase64: string | null; mimeType: string }> => {
      try {
        const client = this.getClient();

        // Ensure text is clean and ready for natural speech
        const cleanPrompt = text.length > 400 ? text.substring(0, 400) : text;

        const response = await client.models.generateContent({
          model: CONFIG.TTS_MODEL,
          contents: [{ parts: [{ text: `Speak in a clear, professional technical interviewer voice: ${cleanPrompt}` }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voiceName || 'Kore' },
              },
            },
          },
        });

        const part = response.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData?.data) {
          return {
            audioBase64: part.inlineData.data,
            mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
          };
        }
      } catch (err) {
        console.warn('Gemini TTS synthesis failed or fallback active:', err);
      }
      return { audioBase64: null, mimeType: 'audio/pcm;rate=24000' };
    };

    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<{ audioBase64: string | null; mimeType: string }>((resolve) => {
      timer = setTimeout(() => {
        resolve({ audioBase64: null, mimeType: 'audio/pcm;rate=24000' });
      }, 5000);
    });

    try {
      const res = await Promise.race([runSynthesis(), timeoutPromise]);
      clearTimeout(timer!);
      return res;
    } catch {
      clearTimeout(timer!);
      return { audioBase64: null, mimeType: 'audio/pcm;rate=24000' };
    }
  }
}

export const ttsService = new TTSService();
