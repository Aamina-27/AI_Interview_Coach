/**
 * AI Interview Coach - Audio Helper Service
 * Manages raw PCM audio decoding from Gemini TTS, Web Audio API playback, and browser SpeechSynthesis fallback.
 */

class AudioService {
  private audioContext: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;

  private getAudioContext(sampleRate = 24000): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx({ sampleRate });
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  /**
   * Plays base64 Gemini TTS audio (24kHz 16-bit PCM or standard audio format).
   */
  public async playBase64Audio(
    base64Data: string,
    sampleRate = 24000,
    onEnded?: () => void
  ): Promise<boolean> {
    this.stopAudio();

    if (!base64Data) {
      if (onEnded) onEnded();
      return false;
    }

    try {
      const ctx = this.getAudioContext(sampleRate);
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      let audioBuffer: AudioBuffer;

      // Check if raw PCM or encoded (WAV/MP3/WebM)
      try {
        // First try standard AudioContext decoding
        const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      } catch (e) {
        // If standard decode fails, decode as raw 16-bit PCM (Gemini TTS default)
        const pcm16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
        const numSamples = pcm16.length;
        audioBuffer = ctx.createBuffer(1, numSamples, sampleRate);
        const channelData = audioBuffer.getChannelData(0);

        for (let i = 0; i < numSamples; i++) {
          channelData[i] = pcm16[i] / 32768.0;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      source.onended = () => {
        this.currentSource = null;
        if (onEnded) onEnded();
      };

      this.currentSource = source;
      source.start(0);
      return true;
    } catch (error) {
      console.warn('Error playing base64 audio with Web Audio API:', error);
      if (onEnded) onEnded();
      return false;
    }
  }

  /**
   * Fallback using browser native SpeechSynthesis API if TTS audio is unavailable
   */
  public speakTextFallback(text: string, voiceName?: string, onEnded?: () => void): boolean {
    if (!('speechSynthesis' in window)) {
      if (onEnded) onEnded();
      return false;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const englishVoice = voices.find(
        (v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'))
      ) || voices.find((v) => v.lang.startsWith('en')) || voices[0];

      utterance.voice = englishVoice;
    }

    utterance.onend = () => {
      if (onEnded) onEnded();
    };

    utterance.onerror = () => {
      if (onEnded) onEnded();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }

  public stopAudio(): void {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {
        // Ignore if already stopped
      }
      this.currentSource = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioService = new AudioService();
