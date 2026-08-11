/**
 * AI Interview Coach - Application Settings & Audio Configuration
 */
import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import { useAuth } from '../context/AuthContext';
import { saveUserSettingsToDb } from '../services/db_client';
import { Settings, Volume2, Mic, Sliders, Check, ShieldCheck, Save } from 'lucide-react';

const availableVoices = [
  { id: 'Kore', name: 'Kore (Female - Clear & Professional)', desc: 'Standard articulate technical voice' },
  { id: 'Zephyr', name: 'Zephyr (Female - Friendly & Natural)', desc: 'Conversational tone' },
  { id: 'Puck', name: 'Puck (Male - Dynamic & Energetic)', desc: 'Expressive male voice' },
  { id: 'Fenrir', name: 'Fenrir (Male - Deep & Calm)', desc: 'Authoritative interviewer tone' },
  { id: 'Charon', name: 'Charon (Male - Steady)', desc: 'Formal tone' },
];

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings } = useInterview();
  const { user } = useAuth();
  const [micTestActive, setMicTestActive] = useState(false);
  const [micTestMessage, setMicTestMessage] = useState('');
  const [savedNotification, setSavedNotification] = useState(false);

  const handleUpdate = (partial: any) => {
    updateSettings(partial);
    if (user) {
      saveUserSettingsToDb(user.id, { ...settings, ...partial });
    }
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2000);
  };

  const testMicrophoneAccess = async () => {
    setMicTestActive(true);
    setMicTestMessage('Testing microphone input stream...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicTestMessage('Microphone permission granted and working perfectly!');
      setTimeout(() => {
        stream.getTracks().forEach((track) => track.stop());
        setMicTestActive(false);
      }, 2500);
    } catch (err: any) {
      setMicTestMessage('Microphone test failed: Permission denied or no input device found.');
      setMicTestActive(false);
    }
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-[#E5E5E0] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-2">
              <Settings className="w-3.5 h-3.5" />
              Application Preferences
            </div>
            <h1 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">Audio & AI Settings</h1>
            <p className="text-[#71716A] text-sm mt-1">
              Configure text-to-speech voice, microphone timers, and AI interviewer evaluation strictness.
            </p>
          </div>

          {savedNotification && (
            <div className="px-3.5 py-1.5 rounded-xl bg-[#4A5D4E]/10 border border-[#4A5D4E]/20 text-[#4A5D4E] text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-[#4A5D4E]" />
              <span>Settings Saved</span>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 space-y-8 shadow-sm">
          {/* Setting 1: TTS Voice Selection */}
          <div className="space-y-4">
            <label className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#4A5D4E]" />
              AI Interviewer TTS Voice
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableVoices.map((v) => {
                const isSelected = settings.preferredVoice === v.id;
                return (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => handleUpdate({ preferredVoice: v.id })}
                    className={`p-4 rounded-xl text-left border transition-all ${
                      isSelected
                        ? 'bg-[#F0F2EF] border-[#4A5D4E] text-[#1A1A1A] shadow-sm'
                        : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#2D2D2D] hover:border-[#DDE2DB]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{v.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#4A5D4E]" />}
                    </div>
                    <p className="text-xs text-[#71716A] mt-1">{v.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Setting 2: Microphone Auto-Start Countdown Delay */}
          <div className="space-y-3 pt-4 border-t border-[#E5E5E0]">
            <label className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#4A5D4E]" />
              Microphone Auto-Start Delay
            </label>
            <p className="text-xs text-[#71716A]">
              Time delay after AI finishes speaking before microphone auto-activates.
            </p>

            <div className="grid grid-cols-3 gap-3 max-w-md">
              {[5, 10, 15].map((sec) => {
                const isSelected = settings.micStartDelay === sec;
                return (
                  <button
                    type="button"
                    key={sec}
                    onClick={() => handleUpdate({ micStartDelay: sec })}
                    className={`p-3 rounded-xl border font-bold text-xs transition-all ${
                      isSelected
                        ? 'bg-[#4A5D4E] border-[#3C4C3F] text-white shadow-sm'
                        : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#2D2D2D] hover:border-[#DDE2DB]'
                    }`}
                  >
                    {sec} Seconds
                  </button>
                );
              })}
            </div>
          </div>

          {/* Setting 3: AI Interviewer Evaluation Strictness */}
          <div className="space-y-3 pt-4 border-t border-[#E5E5E0]">
            <label className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#4A5D4E]" />
              Evaluation Strictness Level
            </label>

            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'LENIENT', label: 'Lenient', desc: 'Encouraging' },
                { id: 'STANDARD', label: 'Standard', desc: 'Balanced tech industry standard' },
                { id: 'RIGOROUS', label: 'Rigorous', desc: 'Strict trade-off evaluation' },
              ].map((st) => {
                const isSelected = settings.aiStrictness === st.id;
                return (
                  <button
                    type="button"
                    key={st.id}
                    onClick={() => handleUpdate({ aiStrictness: st.id as any })}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#F0F2EF] border-[#4A5D4E] text-[#1A1A1A] shadow-sm'
                        : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#2D2D2D] hover:border-[#DDE2DB]'
                    }`}
                  >
                    <span className="font-bold text-xs block">{st.label}</span>
                    <span className="text-[10px] text-[#71716A]">{st.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hardware & Permission Test */}
          <div className="pt-4 border-t border-[#E5E5E0] space-y-3">
            <h3 className="text-sm font-bold text-[#1A1A1A]">Audio Hardware Diagnostics</h3>
            <div className="bg-[#F8F9F8] p-4 rounded-xl border border-[#E5E5E0] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">Test Microphone Hardware</p>
                <p className="text-[11px] text-[#71716A]">Verifies browser microphone input permissions</p>
              </div>

              <button
                type="button"
                onClick={testMicrophoneAccess}
                disabled={micTestActive}
                className="px-4 py-2 bg-white hover:bg-[#F0F2EF] text-[#2D2D2D] border border-[#E5E5E0] text-xs font-semibold rounded-xl transition-colors shadow-sm"
              >
                {micTestActive ? 'Testing...' : 'Run Test'}
              </button>
            </div>

            {micTestMessage && (
              <p className="text-xs font-mono text-[#4A5D4E] bg-[#F0F2EF] p-3 rounded-lg border border-[#DDE2DB]">
                {micTestMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
