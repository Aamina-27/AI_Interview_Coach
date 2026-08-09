/**
 * AI Interview Coach - Server Configuration
 */
import dotenv from 'dotenv';
dotenv.config();

export const CONFIG = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  DEFAULT_MODEL: 'gemini-3.6-flash',
  TTS_MODEL: 'gemini-3.1-flash-tts-preview',
  PRO_MODEL: 'gemini-3.1-pro-preview',
  DB_FILE_PATH: './interview_coach_db.json',
  MAX_SLIDING_WINDOW_EXCHANGES: 3,
};
