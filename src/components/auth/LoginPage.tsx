/**
 * AI Interview Coach - Login Page
 */
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useInterview } from '../../context/InterviewContext';
import { Mic, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { signIn, authError, setAuthError, isLoading } = useAuth();
  const { setCurrentView } = useInterview();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setAuthError(null);

    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setLocalError('Password is required.');
      return;
    }

    try {
      await signIn({ email, password });
      setCurrentView('setup');
    } catch (err: any) {
      // Error handled by AuthContext
    }
  };

  const handleDemoLogin = async () => {
    setLocalError(null);
    setAuthError(null);
    try {
      await signIn({ email: 'candidate@aiinterviewcoach.com', password: 'demo-password-123' });
      setCurrentView('setup');
    } catch (err: any) {
      // Error handled
    }
  };

  const errorMessage = localError || authError;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FBFBFA] flex items-center justify-center p-4 py-12 text-[#2D2D2D]">
      <div className="max-w-md w-full bg-white border border-[#E5E5E0] rounded-2xl p-8 shadow-sm space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#4A5D4E] flex items-center justify-center text-white mx-auto shadow-md shadow-[#4A5D4E]/20">
            <Mic className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">
            Welcome back
          </h1>
          <p className="text-xs text-[#71716A] font-medium">
            Log in to access your interview practice session
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-[#C84B31]/10 border border-[#C84B31]/20 text-[#C84B31] text-xs font-semibold flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1A1A1A] block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#1A1A1A] block">Password</label>
              <button
                type="button"
                onClick={() => setCurrentView('forgot-password')}
                className="text-xs font-bold text-[#4A5D4E] hover:underline focus:outline-none"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] transition-colors"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <span>Signing In...</span>
            ) : (
              <>
                <span>Log In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-[#E5E5E0] w-full"></div>
          <span className="bg-white px-3 text-[11px] font-bold text-[#8A8A80] uppercase tracking-wider absolute">
            OR
          </span>
        </div>

        {/* Guest Practice Button */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2.5 bg-[#F0F2EF] hover:bg-[#E5EAE6] border border-[#DDE2DB] text-[#4A5D4E] font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Mic className="w-4 h-4 text-[#4A5D4E]" />
            <span>Instant Guest Practice (One-Click)</span>
          </button>
        </div>

        {/* Footer Link */}
        <div className="pt-4 border-t border-[#E5E5E0] text-center text-xs text-[#71716A]">
          Don't have an account?{' '}
          <button
            onClick={() => setCurrentView('register')}
            className="font-bold text-[#4A5D4E] hover:underline focus:outline-none"
          >
            Create one
          </button>
        </div>
      </div>
    </div>
  );
};
