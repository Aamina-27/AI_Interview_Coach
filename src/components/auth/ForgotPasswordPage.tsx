/**
 * AI Interview Coach - Forgot Password Page
 */
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useInterview } from '../../context/InterviewContext';
import { Mic, Mail, CheckCircle2, AlertCircle, ArrowLeft, Send } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const { forgotPassword, authError, setAuthError, isLoading } = useAuth();
  const { setCurrentView } = useInterview();

  const [email, setEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setAuthError(null);
    setSuccessMessage(null);

    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    try {
      await forgotPassword(email);
      setSuccessMessage('Password reset instructions have been sent to your email.');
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
            Reset Password
          </h1>
          <p className="text-xs text-[#71716A] font-medium">
            Enter your email to receive password reset instructions
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-[#C84B31]/10 border border-[#C84B31]/20 text-[#C84B31] text-xs font-semibold flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-[#4A5D4E]/10 border border-[#4A5D4E]/20 text-[#4A5D4E] text-xs font-semibold flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4A5D4E]" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <span>Sending...</span>
            ) : (
              <>
                <span>Send Reset Instructions</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-4 border-t border-[#E5E5E0] text-center text-xs">
          <button
            onClick={() => setCurrentView('login')}
            className="inline-flex items-center gap-1.5 font-bold text-[#4A5D4E] hover:underline focus:outline-none"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Log In
          </button>
        </div>
      </div>
    </div>
  );
};
