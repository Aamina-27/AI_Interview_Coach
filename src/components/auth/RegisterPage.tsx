/**
 * AI Interview Coach - Registration Page
 */
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useInterview } from '../../context/InterviewContext';
import { Mic, Lock, Mail, User, CheckCircle, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { signUp, authError, setAuthError, isLoading } = useAuth();
  const { setCurrentView } = useInterview();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setAuthError(null);

    if (!fullName.trim()) {
      setLocalError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setLocalError('You must agree to the Terms & Privacy Policy to continue.');
      return;
    }

    try {
      await signUp({ fullName, email, password });
      setCurrentView('setup');
    } catch (err: any) {
      // Error handled by AuthContext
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
            Create your account
          </h1>
          <p className="text-xs text-[#71716A] font-medium">
            Practice smarter. Interview better.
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
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1A1A1A] block">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Alex Morgan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] transition-colors"
              />
            </div>
          </div>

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
            <label className="font-bold text-[#1A1A1A] block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] transition-colors"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1A1A1A] block">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A8A80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E] transition-colors"
              />
            </div>
          </div>

          {/* Checkbox */}
          <div className="flex items-start gap-2.5 pt-1">
            <input
              type="checkbox"
              id="agreeTerms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 rounded border-[#E5E5E0] text-[#4A5D4E] focus:ring-[#4A5D4E]"
            />
            <label htmlFor="agreeTerms" className="text-xs text-[#71716A] cursor-pointer leading-tight">
              I agree to the <span className="font-bold text-[#1A1A1A]">Terms of Service</span> &{' '}
              <span className="font-bold text-[#1A1A1A]">Privacy Policy</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-4 border-t border-[#E5E5E0] text-center text-xs text-[#71716A]">
          Already have an account?{' '}
          <button
            onClick={() => setCurrentView('login')}
            className="font-bold text-[#4A5D4E] hover:underline focus:outline-none"
          >
            Log in
          </button>
        </div>
      </div>
    </div>
  );
};
