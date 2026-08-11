/**
 * AI Interview Coach - Landing Page
 */
import React from 'react';
import { useInterview } from '../context/InterviewContext';
import { useAuth } from '../context/AuthContext';
import {
  Mic,
  Zap,
  Target,
  BrainCircuit,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Volume2,
  Sparkles,
  Users,
  Terminal,
} from 'lucide-react';
import { AudioWaveform } from './AudioWaveform';

export const LandingPage: React.FC = () => {
  const { setCurrentView } = useInterview();
  const { isAuthenticated } = useAuth();

  const handleStartInterview = () => {
    if (isAuthenticated) {
      setCurrentView('setup');
    } else {
      setCurrentView('login');
    }
  };

  const features = [
    {
      icon: <Mic className="w-6 h-6 text-[#4A5D4E]" />,
      title: 'Voice-Based Interviews',
      description: 'Practice answering technical questions out loud. Integrated STT & TTS create a realistic conversational environment.',
    },
    {
      icon: <BrainCircuit className="w-6 h-6 text-[#4A5D4E]" />,
      title: 'Adaptive Questions',
      description: 'The AI probes deeper with targeted follow-up questions when your answer is incomplete or missing trade-off details.',
    },
    {
      icon: <Target className="w-6 h-6 text-[#3B7A57]" />,
      title: 'Technical Evaluation',
      description: 'Scored objectively on Clarity, Technical Depth, and Relevance with evidence-based criteria citing your exact spoken words.',
    },
    {
      icon: <Zap className="w-6 h-6 text-[#C07D2B]" />,
      title: 'Instant Spoken Feedback',
      description: 'Hear constructive feedback immediately after answering, including suggested ideal responses and key missing concepts.',
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-[#4A5D4E]" />,
      title: 'Performance Analytics',
      description: 'Comprehensive post-interview scorecards, topic recommendations, and history tracking to chart your improvement.',
    },
    {
      icon: <Terminal className="w-6 h-6 text-[#4A5D4E]" />,
      title: 'Role-Specific Scenarios',
      description: 'Tailored questions for Java, Python, Full Stack, ML, Data Science, and Software Engineering at any seniority level.',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Choose Role',
      desc: 'Select your target engineering domain, experience level, and focus topics.',
    },
    {
      step: '02',
      title: 'Meet Your AI Interviewer',
      desc: 'The AI speaks realistic technical questions aloud using clear speech synthesis.',
    },
    {
      step: '03',
      title: 'Answer Naturally',
      desc: 'Your microphone auto-activates after a short countdown. Speak naturally.',
    },
    {
      step: '04',
      title: 'Receive Feedback',
      desc: 'Get immediate spoken & written evaluation across Clarity, Technical Depth, and Relevance.',
    },
    {
      step: '05',
      title: 'Improve & Track',
      desc: 'Review detailed analytics, weak topic breakdowns, and track score history.',
    },
  ];

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden border-b border-[#E5E5E0]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E5EAE6]/60 via-[#FBFBFA] to-[#FBFBFA] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#4A5D4E]" />
                AI Voice Technical Interview Simulator
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1A1A1A] leading-[1.1]">
                Practice Interviews. <br />
                <span className="text-[#4A5D4E]">
                  Speak With Confidence.
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-[#71716A] max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                An AI-powered interviewer that asks realistic technical questions, listens to your answers, and gives structured feedback.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={handleStartInterview}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
                >
                  <Mic className="w-5 h-5" />
                  Start Interview
                  <ArrowRight className="w-5 h-5" />
                </button>

                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto px-6 py-4 rounded-xl font-medium text-[#2D2D2D] hover:text-[#1A1A1A] bg-white hover:bg-[#F5F5F2] border border-[#E5E5E0] flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  How It Works
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#71716A] font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57]" /> Real-time Speech-to-Text
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57]" /> Gemini LLM & TTS
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57]" /> Evidence-Based Scoring
                </div>
              </div>
            </div>

            {/* Hero Right Interactive Mockup */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none bg-white border border-[#E5E5E0] rounded-2xl shadow-xl overflow-hidden p-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E0] mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#C84B31]" />
                    <div className="w-3 h-3 rounded-full bg-[#C07D2B]" />
                    <div className="w-3 h-3 rounded-full bg-[#3B7A57]" />
                  </div>
                  <span className="text-xs font-mono text-[#4A5D4E] bg-[#F0F2EF] px-2.5 py-1 rounded-md border border-[#DDE2DB] font-medium">
                    Java Backend Interview
                  </span>
                </div>

                {/* Simulated Avatar Card */}
                <div className="bg-[#F8F9F8] rounded-xl p-6 border border-[#E5E5E0] flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-[#4A5D4E] flex items-center justify-center text-white shadow-lg shadow-[#4A5D4E]/25">
                      <Volume2 className="w-10 h-10 animate-bounce" />
                    </div>
                    <span className="absolute -bottom-1 right-0 w-4 h-4 rounded-full bg-[#3B7A57] ring-4 ring-[#F8F9F8]" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#1A1A1A] text-base">AI Interviewer</h3>
                    <p className="text-xs text-[#4A5D4E] font-medium">Speaking question...</p>
                  </div>

                  <AudioWaveform active={true} color="bg-[#4A5D4E]" barCount={16} />

                  <div className="w-full bg-[#F0F2EF] p-3.5 rounded-lg border border-[#DDE2DB] text-left text-xs text-[#1A1A1A] leading-relaxed font-serif">
                    "Can you explain the difference between an interface and an abstract class in Java?"
                  </div>
                </div>

                {/* Microphone Countdown Badge */}
                <div className="mt-4 bg-[#E5EAE6]/60 border border-[#4A5D4E]/20 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#4A5D4E]/20 flex items-center justify-center text-[#4A5D4E]">
                      <Mic className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1A1A1A]">Microphone activates automatically</p>
                      <p className="text-[11px] text-[#4A5D4E]">Countdown starting in 10s</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#4A5D4E] bg-white px-2.5 py-1 rounded-lg border border-[#DDE2DB]">
                    00:10
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features" className="py-20 bg-white border-b border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E]">
              Built For Serious Engineers
            </h2>
            <p className="text-3xl sm:text-4xl font-bold text-[#1A1A1A] tracking-tight">
              A Complete Technical Interview Simulator
            </p>
            <p className="text-[#71716A] text-base">
              Designed to match the rigor of real software engineering interviews at top tech companies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F8F9F8] hover:bg-white border border-[#E5E5E0] hover:border-[#4A5D4E]/40 p-6 rounded-2xl transition-all duration-300 flex flex-col space-y-3 group shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F0F2EF] border border-[#DDE2DB] flex items-center justify-center group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] tracking-tight">{item.title}</h3>
                <p className="text-sm text-[#71716A] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="how-it-works" className="py-20 border-b border-[#E5E5E0] bg-[#FBFBFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E]">
              Simple & Effective Workflow
            </h2>
            <p className="text-3xl sm:text-4xl font-bold text-[#1A1A1A] tracking-tight">
              How Your AI Interview Works
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            {workflowSteps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E5E5E0] p-6 rounded-xl relative flex flex-col justify-between hover:border-[#4A5D4E]/40 transition-colors shadow-sm"
              >
                <div>
                  <span className="text-2xl font-extrabold text-[#4A5D4E]/30 block mb-3 font-mono">
                    {step.step}
                  </span>
                  <h3 className="text-base font-bold text-[#1A1A1A] mb-2">{step.title}</h3>
                  <p className="text-xs text-[#71716A] leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-16 bg-[#E5EAE6]/50 border-t border-[#E5E5E0] text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
            Ready to Ace Your Next Technical Interview?
          </h2>
          <p className="text-[#71716A] text-base max-w-2xl mx-auto">
            Start a practice session now and get immediate, objective feedback on your technical depth, clarity, and relevance.
          </p>
          <button
            onClick={handleStartInterview}
            className="px-8 py-4 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 inline-flex items-center gap-3 transition-all hover:scale-105"
          >
            <Mic className="w-5 h-5" />
            Start Practice Interview Now
          </button>
        </div>
      </section>
    </div>
  );
};
