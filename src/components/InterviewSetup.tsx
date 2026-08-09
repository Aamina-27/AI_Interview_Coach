/**
 * AI Interview Coach - Interview Setup Wizard
 */
import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import {
  InterviewConfig,
  InterviewRole,
  ExperienceLevel,
  InterviewType,
} from '../types';
import { Play, Sparkles, Check, Plus, X, ShieldAlert, ArrowLeft } from 'lucide-react';

const roles: InterviewRole[] = [
  'Java Backend Developer',
  'Python Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'Machine Learning Engineer',
  'Software Engineer',
];

const levels: ExperienceLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const types: InterviewType[] = ['Technical', 'Behavioral', 'Mixed'];
const questionOptions = [5, 10, 15];

const suggestedFocusAreas: Record<InterviewRole, string[]> = {
  'Java Backend Developer': ['Java', 'OOP', 'Spring Boot', 'SQL', 'DBMS', 'JVM', 'Concurrency', 'REST APIs'],
  'Python Developer': ['Python', 'FastAPI', 'OOP', 'GIL', 'Asyncio', 'SQL', 'Data Structures', 'Testing'],
  'Full Stack Developer': ['React', 'Node.js', 'JavaScript', 'TypeScript', 'GraphQL', 'REST', 'CSS/Tailwind', 'Database Indexing'],
  'Data Analyst': ['SQL', 'Data Visualization', 'Python/Pandas', 'Statistics', 'A/B Testing', 'ETL Pipelines'],
  'Data Scientist': ['Machine Learning', 'Python', 'SQL', 'Statistics', 'Deep Learning', 'Feature Engineering'],
  'Machine Learning Engineer': ['PyTorch/TensorFlow', 'MLOps', 'Model Deployment', 'NLP', 'Computer Vision', 'System Design'],
  'Software Engineer': ['Data Structures', 'Algorithms', 'System Design', 'OOP', 'Code Quality', 'Debugging'],
};

export const InterviewSetup: React.FC = () => {
  const { startNewInterview, setCurrentView, isLoading, loadingMessage, audioError } = useInterview();

  const [role, setRole] = useState<InterviewRole>('Java Backend Developer');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermediate');
  const [interviewType, setInterviewType] = useState<InterviewType>('Technical');
  const [totalQuestions, setTotalQuestions] = useState<number>(5);
  const [focusAreas, setFocusAreas] = useState<string[]>(['Java', 'OOP', 'SQL', 'Spring Boot']);
  const [customTagInput, setCustomTagInput] = useState('');

  const handleRoleChange = (newRole: InterviewRole) => {
    setRole(newRole);
    setFocusAreas(suggestedFocusAreas[newRole]?.slice(0, 4) || []);
  };

  const toggleFocusArea = (tag: string) => {
    setFocusAreas((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomFocusArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTagInput.trim() && !focusAreas.includes(customTagInput.trim())) {
      setFocusAreas((prev) => [...prev, customTagInput.trim()]);
      setCustomTagInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const config: InterviewConfig = {
      role,
      experienceLevel,
      interviewType,
      totalQuestions,
      focusAreas,
      micDelaySeconds: 10,
    };
    await startNewInterview(config);
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Back navigation */}
        <button
          onClick={() => setCurrentView('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#71716A] hover:text-[#1A1A1A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Interview Setup Wizard
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1A1A1A]">
            Configure Your Interview
          </h1>
          <p className="text-[#71716A] text-sm mt-1">
            Customize your AI interviewer parameters to match your upcoming technical interview target.
          </p>
        </div>

        {audioError && (
          <div className="bg-[#C84B31]/10 border border-[#C84B31]/30 text-[#C84B31] p-4 rounded-xl text-sm flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p>{audioError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Controls */}
          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 space-y-8 shadow-sm">
            {/* Field 1: Interview Role */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                1. Select Target Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {roles.map((r) => {
                  const isSelected = role === r;
                  return (
                    <button
                      type="button"
                      key={r}
                      onClick={() => handleRoleChange(r)}
                      className={`p-3.5 rounded-xl text-left border font-medium text-sm transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#F0F2EF] border-[#4A5D4E] text-[#1A1A1A] font-semibold shadow-sm'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#2D2D2D] hover:border-[#DDE2DB] hover:bg-white'
                      }`}
                    >
                      <span>{r}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#4A5D4E]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 2: Experience Level */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                2. Experience Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {levels.map((lvl) => {
                  const isSelected = experienceLevel === lvl;
                  return (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setExperienceLevel(lvl)}
                      className={`p-3 rounded-xl border text-center font-medium text-sm transition-all ${
                        isSelected
                          ? 'bg-[#4A5D4E] border-[#3C4C3F] text-white font-semibold shadow-sm'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#71716A] hover:text-[#1A1A1A] hover:border-[#DDE2DB]'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 3: Interview Type */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                3. Interview Type
              </label>
              <div className="grid grid-cols-3 gap-3">
                {types.map((t) => {
                  const isSelected = interviewType === t;
                  return (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setInterviewType(t)}
                      className={`p-3 rounded-xl border text-center font-medium text-sm transition-all ${
                        isSelected
                          ? 'bg-[#4A5D4E] border-[#3C4C3F] text-white font-semibold shadow-sm'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#71716A] hover:text-[#1A1A1A] hover:border-[#DDE2DB]'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 4: Number of Questions */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                4. Planned Number of Questions
              </label>
              <div className="grid grid-cols-3 gap-3">
                {questionOptions.map((qCount) => {
                  const isSelected = totalQuestions === qCount;
                  return (
                    <button
                      type="button"
                      key={qCount}
                      onClick={() => setTotalQuestions(qCount)}
                      className={`p-3 rounded-xl border text-center font-medium text-sm transition-all ${
                        isSelected
                          ? 'bg-[#4A5D4E] border-[#3C4C3F] text-white font-semibold shadow-sm'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] text-[#71716A] hover:text-[#1A1A1A] hover:border-[#DDE2DB]'
                      }`}
                    >
                      {qCount} Questions
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 5: Focus Areas */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                5. Focus Areas & Topics (Optional)
              </label>

              <div className="flex flex-wrap gap-2 mb-3">
                {(suggestedFocusAreas[role] || []).map((tag) => {
                  const isSelected = focusAreas.includes(tag);
                  return (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => toggleFocusArea(tag)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#F0F2EF] text-[#4A5D4E] border-[#4A5D4E]/40 font-bold'
                          : 'bg-[#F8F9F8] text-[#71716A] border-[#E5E5E0] hover:text-[#1A1A1A]'
                      }`}
                    >
                      {isSelected ? <Check className="w-3 h-3 text-[#4A5D4E]" /> : <Plus className="w-3 h-3" />}
                      {tag}
                    </button>
                  );
                })}
              </div>

              {/* Custom Tag Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add custom focus area (e.g., Redis, Kubernetes)..."
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomFocusArea(e);
                    }
                  }}
                  className="flex-1 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E]"
                />
                <button
                  type="button"
                  onClick={addCustomFocusArea}
                  className="px-4 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-6 shadow-sm">
              <h2 className="text-base font-bold text-[#1A1A1A] border-b border-[#E5E5E0] pb-3 flex items-center justify-between">
                Interview Summary
                <span className="text-xs font-bold text-[#4A5D4E] bg-[#F0F2EF] px-2.5 py-1 rounded-md border border-[#DDE2DB]">
                  Ready
                </span>
              </h2>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#71716A] font-medium">Target Role</p>
                  <p className="font-semibold text-[#1A1A1A] text-base mt-0.5">{role}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#71716A] font-medium">Level</p>
                    <p className="font-semibold text-[#4A5D4E] mt-0.5">{experienceLevel}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#71716A] font-medium">Type</p>
                    <p className="font-semibold text-[#4A5D4E] mt-0.5">{interviewType}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#71716A] font-medium">Planned Questions</p>
                  <p className="font-semibold text-[#1A1A1A] mt-0.5">{totalQuestions} Questions</p>
                </div>

                <div>
                  <p className="text-xs text-[#71716A] font-medium">Focus Topics</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {focusAreas.length > 0 ? (
                      focusAreas.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-md bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB] text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#8A8A80] italic">General comprehensive topic coverage</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{loadingMessage || 'Initializing Room...'}</span>
                    </div>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      Start Interview Room
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
