/**
 * AI Interview Coach - Practice Dashboard & Interview Setup Wizard
 */
import React, { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import { useAuth } from '../context/AuthContext';
import {
  InterviewConfig,
  InterviewRole,
  ExperienceLevel,
  InterviewType,
  InterviewSession,
} from '../types';
import {
  Play,
  Sparkles,
  Check,
  Plus,
  ShieldAlert,
  ArrowLeft,
  Award,
  BarChart2,
  Calendar,
  Clock,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Target,
  ChevronRight,
  TrendingUp,
  FileText,
  Upload,
  Zap,
  Briefcase,
  AlertCircle,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import { InterviewMode, ExtractedJd, ExtractedResume } from '../types';

const exampleRoles = [
  'Java Backend Developer',
  'SDE-1',
  'Associate Software Engineer',
  'Data Engineer',
  'AI Engineer',
  'Full Stack Developer',
  'DevOps Engineer',
];

const presetFocusAreas: Record<string, string[]> = {
  'Java Backend Developer': ['Java', 'OOP', 'Spring Boot', 'SQL', 'DBMS', 'JVM', 'Concurrency', 'REST APIs'],
  'Python Developer': ['Python', 'FastAPI', 'OOP', 'GIL', 'Asyncio', 'SQL', 'Data Structures', 'Testing'],
  'Full Stack Developer': ['React', 'Node.js', 'JavaScript', 'TypeScript', 'GraphQL', 'REST', 'CSS/Tailwind', 'Database Indexing'],
  'Data Analyst': ['SQL', 'Data Visualization', 'Python/Pandas', 'Statistics', 'A/B Testing', 'ETL Pipelines'],
  'Data Scientist': ['Machine Learning', 'Python', 'SQL', 'Statistics', 'Deep Learning', 'Feature Engineering'],
  'Machine Learning Engineer': ['PyTorch/TensorFlow', 'MLOps', 'Model Deployment', 'NLP', 'Computer Vision', 'System Design'],
  'Software Engineer': ['Data Structures', 'Algorithms', 'System Design', 'OOP', 'Code Quality', 'Debugging'],
  'Data Engineer': ['SQL', 'Spark', 'Kafka', 'ETL Pipelines', 'Data Warehousing', 'Python'],
  'DevOps Engineer': ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Linux'],
  'AI Engineer': ['LLMs', 'Python', 'PyTorch', 'Prompt Engineering', 'LangChain/LlamaIndex', 'Vector DBs'],
};

export function getSuggestedFocusAreasForRole(roleName: string): string[] {
  if (presetFocusAreas[roleName]) {
    return presetFocusAreas[roleName];
  }
  const lower = (roleName || '').toLowerCase();
  if (lower.includes('java')) return ['Java', 'Spring Boot', 'SQL', 'REST APIs', 'Concurrency', 'JVM'];
  if (lower.includes('python')) return ['Python', 'FastAPI', 'SQL', 'Asyncio', 'OOP', 'Data Structures'];
  if (lower.includes('data engineer') || lower.includes('data analyst')) return ['SQL', 'ETL', 'Python/Pandas', 'Data Pipelines', 'Data Warehousing'];
  if (lower.includes('data scientist') || lower.includes('ml') || lower.includes('ai')) return ['Machine Learning', 'Python', 'PyTorch/TensorFlow', 'Model Deployment', 'Vector DBs'];
  if (lower.includes('full stack') || lower.includes('frontend') || lower.includes('react')) return ['React', 'TypeScript', 'Node.js', 'REST APIs', 'GraphQL', 'System Architecture'];
  if (lower.includes('cloud') || lower.includes('devops')) return ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'System Design'];
  if (lower.includes('sde') || lower.includes('software') || lower.includes('developer') || lower.includes('engineer')) return ['Data Structures', 'Algorithms', 'System Design', 'OOP', 'Code Quality', 'SQL'];
  return ['Core CS Concepts', 'Problem Solving', 'System Architecture', 'Testing', 'Code Quality'];
}

const levels: ExperienceLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const types: InterviewType[] = ['Technical', 'Behavioral', 'Mixed'];
const questionOptions = [5, 10, 15];

export const InterviewSetup: React.FC = () => {
  const { startNewInterview, setCurrentView, history, setSelectedHistorySession, isLoading, loadingMessage, audioError } =
    useInterview();
  const { profile, user } = useAuth();

  const [showWizard, setShowWizard] = useState(false);

  // Wizard state
  const [mode, setMode] = useState<InterviewMode>('standard');
  const [role, setRole] = useState<InterviewRole>((profile?.preferred_role as InterviewRole) || 'Java Backend Developer');
  const [isRoleDetectedFromJd, setIsRoleDetectedFromJd] = useState(false);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermediate');
  const [interviewType, setInterviewType] = useState<InterviewType>('Technical');
  const [totalQuestions, setTotalQuestions] = useState<number>(5);
  const [focusAreas, setFocusAreas] = useState<string[]>(['Java', 'OOP', 'SQL', 'Spring Boot']);
  const [customTagInput, setCustomTagInput] = useState('');

  // Targeted mode state
  const [jdText, setJdText] = useState('');
  const [extractedJd, setExtractedJd] = useState<ExtractedJd | null>(null);
  const [isParsingJd, setIsParsingJd] = useState(false);
  const [jdError, setJdError] = useState<string | null>(null);

  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [extractedResume, setExtractedResume] = useState<ExtractedResume | null>(null);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  const completedInterviews = history.filter((s) => s.status === 'COMPLETED');
  const totalCompleted = completedInterviews.length;
  const avgScore = totalCompleted > 0
    ? Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.totalScore || 0), 0) / totalCompleted)
    : 0;
  const bestScore = totalCompleted > 0
    ? Math.max(...completedInterviews.map((s) => s.totalScore || 0))
    : 0;
  const totalQuestionsAnswered = history.reduce((acc, curr) => acc + (curr.questions?.length || 0), 0);

  // Calculate dynamic performance breakdown metrics from actual stored evaluation data
  const allEvaluatedQuestions = history
    .flatMap((s) => s.questions || [])
    .filter((q) => q.evaluation && typeof q.evaluation.technical_depth === 'number');

  const totalEvaluated = allEvaluatedQuestions.length;
  const totalSessionsCount = completedInterviews.length;

  const avgDepthPct = totalEvaluated > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.technical_depth || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0;

  const avgClarityPct = totalEvaluated > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.clarity || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0;

  const avgRelevancePct = totalEvaluated > 0
    ? Math.round((allEvaluatedQuestions.reduce((acc, q) => acc + (q.evaluation?.relevance || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0;

  const getRatingLabel = (pct: number) => {
    if (pct >= 85) return { label: 'Excellent', color: 'text-[#3B7A57]' };
    if (pct >= 70) return { label: 'Strong', color: 'text-[#4A5D4E]' };
    if (pct >= 55) return { label: 'Good', color: 'text-[#C07D2B]' };
    return { label: 'Needs Practice', color: 'text-[#C84B31]' };
  };

  // Identify weakest and strongest categories
  const categories = [
    { name: 'Technical Depth', score: avgDepthPct, desc: 'Covers core architectural concepts and trade-offs.' },
    { name: 'Clarity & Pace', score: avgClarityPct, desc: 'Structure, articulation, and concise delivery.' },
    { name: 'Relevance & Directness', score: avgRelevancePct, desc: 'Directly addresses prompt criteria.' },
  ].sort((a, b) => a.score - b.score);

  const weakestCategory = categories[0];
  const strongestCategory = categories[categories.length - 1];

  const recentWeaknesses = Array.from(
    new Set(allEvaluatedQuestions.flatMap((q) => q.evaluation?.weaknesses || []))
  ).filter(Boolean).slice(0, 3);

  const recentStrengths = Array.from(
    new Set(allEvaluatedQuestions.flatMap((q) => q.evaluation?.strengths || []))
  ).filter(Boolean).slice(0, 3);

  // Parse Job Description API handler
  const handleParseJd = async () => {
    if (!jdText.trim()) {
      setJdError('Please paste a job description first.');
      return;
    }
    setJdError(null);
    setIsParsingJd(true);
    try {
      const res = await fetch('/api/interview/parse-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to parse job description');
      const extracted: ExtractedJd = data.extracted || data;
      setExtractedJd(extracted);

      // Auto-detect Target Role from Job Description
      const detectedRole = extracted.role || (extracted as any).roleTitle;
      if (detectedRole && detectedRole.trim()) {
        const roleTitle = detectedRole.trim();
        setRole(roleTitle);
        setIsRoleDetectedFromJd(true);
        const suggestedFocus = getSuggestedFocusAreasForRole(roleTitle);
        if (extracted.requiredSkills && extracted.requiredSkills.length > 0) {
          setFocusAreas(Array.from(new Set([...extracted.requiredSkills.slice(0, 4), ...suggestedFocus.slice(0, 4)])));
        } else {
          setFocusAreas(suggestedFocus.slice(0, 6));
        }
      } else if (extracted.requiredSkills && extracted.requiredSkills.length > 0) {
        setFocusAreas((prev) => Array.from(new Set([...prev, ...extracted.requiredSkills!.slice(0, 4)])));
      }
    } catch (err: any) {
      setJdError(err.message || 'Error analyzing job description');
    } finally {
      setIsParsingJd(false);
    }
  };

  // Parse Resume File API handler
  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFileName(file.name);
    setResumeError(null);
    setIsParsingResume(true);

    try {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            const b64 = result.includes(',') ? result.split(',')[1] : result;
            resolve(b64);
          };
          reader.onerror = () => reject(new Error('Failed to read PDF file from disk.'));
          reader.readAsDataURL(file);
        });

        const res = await fetch('/api/interview/parse-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pdfBase64: base64 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to parse PDF resume');
        const extracted: ExtractedResume = data.extracted || data;
        setExtractedResume(extracted);
        if (extracted.skills && extracted.skills.length > 0) {
          setFocusAreas((prev) => Array.from(new Set([...prev, ...extracted.skills!.slice(0, 4)])));
        }
      } else {
        // Plain text file
        const text = await file.text();
        const res = await fetch('/api/interview/parse-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resumeText: text }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to parse text resume');
        const extracted: ExtractedResume = data.extracted || data;
        setExtractedResume(extracted);
        if (extracted.skills && extracted.skills.length > 0) {
          setFocusAreas((prev) => Array.from(new Set([...prev, ...extracted.skills!.slice(0, 4)])));
        }
      }
    } catch (err: any) {
      setResumeError(err.message || 'Error processing resume');
    } finally {
      setIsParsingResume(false);
    }
  };

  // Apply Weak Topics handler for Feature 3
  const handleApplyWeakTopics = () => {
    if (recentWeaknesses.length > 0) {
      setFocusAreas(recentWeaknesses);
      setMode('weak_areas');
    }
  };

  const handleRoleChange = (newRole: string) => {
    setRole(newRole);
    setIsRoleDetectedFromJd(false);
    setFocusAreas(getSuggestedFocusAreasForRole(newRole).slice(0, 4));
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

  const [targetingError, setTargetingError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTargetingError(null);

    if (!role || !role.trim()) {
      setTargetingError("Please enter the target role you're preparing for.");
      return;
    }

    if (mode === 'targeted' && !extractedJd && !extractedResume) {
      setTargetingError('Targeted interview requires a Job Description or Resume. Please paste a JD or upload a Resume first.');
      return;
    }

    const config: InterviewConfig = {
      mode,
      role: role.trim(),
      experienceLevel,
      interviewType,
      totalQuestions,
      focusAreas,
      micDelaySeconds: 10,
      extractedJd: mode === 'targeted' ? (extractedJd || undefined) : undefined,
      extractedResume: mode === 'targeted' ? (extractedResume || undefined) : undefined,
      weakTopicsToPractice: mode === 'weak_areas' ? focusAreas : undefined,
    };
    await startNewInterview(config);
  };

  const openInterviewDetails = (session: InterviewSession) => {
    setSelectedHistorySession(session);
    setCurrentView('detail');
  };

  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {audioError && (
          <div className="bg-[#C84B31]/10 border border-[#C84B31]/30 text-[#C84B31] p-4 rounded-xl text-sm flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p>{audioError}</p>
          </div>
        )}

        {!showWizard ? (
          /* ================= DASHBOARD VIEW ================= */
          <div className="space-y-8">
            {/* Header Banner */}
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Candidate Dashboard
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
                  Ready for your next interview, {profile?.full_name?.split(' ')[0] || 'Candidate'}?
                </h1>
                <p className="text-xs sm:text-sm text-[#71716A]">
                  Track your voice practice sessions, review metrics, or jump straight into an AI mock interview.
                </p>
              </div>

              <button
                onClick={() => setShowWizard(true)}
                className="px-6 py-3.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-sm rounded-xl shadow-md shadow-[#4A5D4E]/20 flex items-center gap-2.5 transition-all shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                Start New Interview
              </button>
            </div>

            {/* Performance Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
                  <span>Average Score</span>
                  <BarChart2 className="w-4 h-4 text-[#4A5D4E]" />
                </div>
                <div className="text-3xl font-extrabold text-[#1A1A1A]">{avgScore}%</div>
                <p className="text-[11px] text-[#8A8A80]">Overall technical score</p>
              </div>

              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
                  <span>Best Score</span>
                  <Award className="w-4 h-4 text-[#4A5D4E]" />
                </div>
                <div className="text-3xl font-extrabold text-[#1A1A1A]">{bestScore}%</div>
                <p className="text-[11px] text-[#8A8A80]">Highest interview record</p>
              </div>

              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
                  <span>Interviews Completed</span>
                  <Check className="w-4 h-4 text-[#4A5D4E]" />
                </div>
                <div className="text-3xl font-extrabold text-[#1A1A1A]">{totalCompleted}</div>
                <p className="text-[11px] text-[#8A8A80]">Total full sessions</p>
              </div>

              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
                  <span>Questions Answered</span>
                  <BookOpen className="w-4 h-4 text-[#4A5D4E]" />
                </div>
                <div className="text-3xl font-extrabold text-[#1A1A1A]">{totalQuestionsAnswered}</div>
                <p className="text-[11px] text-[#8A8A80]">Spoken response evaluations</p>
              </div>
            </div>

            {/* Recommended Focus Area Indicators */}
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E0] pb-3 gap-1">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#4A5D4E]" />
                  <h2 className="text-sm font-extrabold text-[#1A1A1A]">Recommended Focus & Performance Breakdown</h2>
                </div>
                <span className="text-xs text-[#8A8A80] font-medium">
                  {totalEvaluated === 0
                    ? 'Early Performance Snapshot'
                    : totalSessionsCount <= 1
                      ? 'Early Performance Snapshot (1 session)'
                      : `Based on ${totalEvaluated} questions across ${totalSessionsCount} sessions`}
                </span>
              </div>

              {totalEvaluated === 0 ? (
                <div className="p-6 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0] text-center space-y-2">
                  <p className="text-sm font-bold text-[#1A1A1A]">Early Performance Snapshot</p>
                  <p className="text-xs text-[#71716A] max-w-md mx-auto">
                    Complete your first voice interview to generate a performance breakdown based on your actual responses.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1 text-xs">
                    {/* Technical Depth */}
                    <div className="space-y-2 p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0]">
                      <div className="flex justify-between font-bold text-[#1A1A1A]">
                        <span>Technical Depth</span>
                        <span className={getRatingLabel(avgDepthPct).color}>
                          {getRatingLabel(avgDepthPct).label} ({avgDepthPct}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#4A5D4E] h-full rounded-full transition-all duration-500" style={{ width: `${avgDepthPct}%` }}></div>
                      </div>
                      <p className="text-[11px] text-[#71716A]">
                        Evaluates mastery of underlying concepts, edge cases, and architectural trade-offs.
                      </p>
                    </div>

                    {/* Clarity & Pace */}
                    <div className="space-y-2 p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0]">
                      <div className="flex justify-between font-bold text-[#1A1A1A]">
                        <span>Clarity & Pace</span>
                        <span className={getRatingLabel(avgClarityPct).color}>
                          {getRatingLabel(avgClarityPct).label} ({avgClarityPct}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#4A5D4E] h-full rounded-full transition-all duration-500" style={{ width: `${avgClarityPct}%` }}></div>
                      </div>
                      <p className="text-[11px] text-[#71716A]">
                        Evaluates spoken clarity, structural organization, and articulation pace.
                      </p>
                    </div>

                    {/* Relevance */}
                    <div className="space-y-2 p-3.5 bg-[#F8F9F8] rounded-xl border border-[#E5E5E0]">
                      <div className="flex justify-between font-bold text-[#1A1A1A]">
                        <span>Relevance & Directness</span>
                        <span className={getRatingLabel(avgRelevancePct).color}>
                          {getRatingLabel(avgRelevancePct).label} ({avgRelevancePct}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#4A5D4E] h-full rounded-full transition-all duration-500" style={{ width: `${avgRelevancePct}%` }}></div>
                      </div>
                      <p className="text-[11px] text-[#71716A]">
                        Evaluates direct alignment with the prompt without off-topic tangents.
                      </p>
                    </div>
                  </div>

                  {/* Weakest vs Strongest Analysis Box */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                    <div className="p-3.5 bg-[#F0F2EF] border border-[#DDE2DB] rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 font-bold text-[#4A5D4E]">
                        <TrendingUp className="w-4 h-4" />
                        <span>Recommended Focus: {weakestCategory.name} ({weakestCategory.score}%)</span>
                      </div>
                      <p className="text-[#2D2D2D] leading-relaxed">
                        {recentWeaknesses.length > 0
                          ? `Key area for improvement: ${recentWeaknesses.join('; ')}.`
                          : `Focus on deepening your ${weakestCategory.name.toLowerCase()} in your next session.`}
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 font-bold text-[#3B7A57]">
                        <Award className="w-4 h-4" />
                        <span>Strongest Area: {strongestCategory.name} ({strongestCategory.score}%)</span>
                      </div>
                      <p className="text-[#2D2D2D] leading-relaxed">
                        {recentStrengths.length > 0
                          ? `Consistent strengths: ${recentStrengths.join('; ')}.`
                          : `Great job maintaining high ${strongestCategory.name.toLowerCase()} across answers!`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Interviews List */}
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-3">
                <h2 className="text-sm font-extrabold text-[#1A1A1A]">Recent Interview History</h2>
                <button
                  onClick={() => setCurrentView('history')}
                  className="text-xs font-bold text-[#4A5D4E] hover:underline flex items-center gap-1"
                >
                  View All ({history.length})
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {history.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[#F0F2EF] text-[#4A5D4E] flex items-center justify-center mx-auto">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-[#1A1A1A]">No interviews taken yet</p>
                  <p className="text-xs text-[#71716A] max-w-sm mx-auto">
                    Start your first voice technical interview practice to receive instant AI evaluation reports.
                  </p>
                  <button
                    onClick={() => setShowWizard(true)}
                    className="px-5 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                  >
                    Start First Interview
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E5E0]">
                  {history.slice(0, 5).map((session) => (
                    <div
                      key={session.id}
                      onClick={() => openInterviewDetails(session)}
                      className="py-4 hover:bg-[#F8F9F8] px-3 -mx-3 rounded-xl transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#1A1A1A]">{session.config.role}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0F2EF] text-[#4A5D4E] border border-[#DDE2DB]">
                            {session.config.experienceLevel}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-[#71716A]">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#8A8A80]" />
                            {new Date(session.startTime).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span>{session.questions.length} questions answered</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end sm:self-center">
                        <div className="text-right">
                          <div className="text-sm font-extrabold text-[#1A1A1A]">
                            {session.totalScore ? `${session.totalScore}%` : 'In Progress'}
                          </div>
                          <span className="text-[11px] text-[#8A8A80]">Overall Score</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8A8A80]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ================= WIZARD FORM VIEW ================= */
          <div className="space-y-6">
            <button
              onClick={() => setShowWizard(false)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#71716A] hover:text-[#1A1A1A] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F0F2EF] border border-[#DDE2DB] text-[#4A5D4E] text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Interview Setup Wizard
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A]">
                Configure Your Interview Parameters
              </h1>
              <p className="text-[#71716A] text-xs sm:text-sm mt-1">
                Customize your AI interviewer role, difficulty, and focus areas.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Form Controls */}
              <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 space-y-8 shadow-sm">
                {/* Field 0: Interview Mode Selection */}
                <div className="space-y-3 border-b border-[#E5E5E0] pb-6">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                    Select Practice Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setMode('standard')}
                      className={`p-4 rounded-xl border text-left space-y-1 transition-all ${
                        mode === 'standard'
                          ? 'bg-[#F0F2EF] border-[#4A5D4E] ring-1 ring-[#4A5D4E]'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] hover:border-[#DDE2DB]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#1A1A1A]">Standard</span>
                        <Target className="w-4 h-4 text-[#4A5D4E]" />
                      </div>
                      <p className="text-[11px] text-[#71716A]">General role-based technical & behavioral questions</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('targeted')}
                      className={`p-4 rounded-xl border text-left space-y-1 transition-all ${
                        mode === 'targeted'
                          ? 'bg-[#F0F2EF] border-[#4A5D4E] ring-1 ring-[#4A5D4E]'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] hover:border-[#DDE2DB]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#1A1A1A]">Job-Targeted</span>
                        <Briefcase className="w-4 h-4 text-[#4A5D4E]" />
                      </div>
                      <p className="text-[11px] text-[#71716A]">Tailored to specific Job Description & Resume</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('weak_areas');
                        handleApplyWeakTopics();
                      }}
                      className={`p-4 rounded-xl border text-left space-y-1 transition-all ${
                        mode === 'weak_areas'
                          ? 'bg-[#F0F2EF] border-[#4A5D4E] ring-1 ring-[#4A5D4E]'
                          : 'bg-[#F8F9F8] border-[#E5E5E0] hover:border-[#DDE2DB]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#1A1A1A]">Weak Areas</span>
                        <Zap className="w-4 h-4 text-amber-500" />
                      </div>
                      <p className="text-[11px] text-[#71716A]">Target topics where past scores were lowest</p>
                    </button>
                  </div>

                  {/* Targeted Mode Inputs */}
                  {mode === 'targeted' && (
                    <div className="p-4 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl space-y-5 mt-4">
                      <div className="text-xs font-bold text-[#1A1A1A] flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-[#4A5D4E]" />
                        Job Description & Resume Tailoring
                      </div>

                      <div className="text-[11px] text-[#71716A] bg-[#F0F2EF] p-2.5 rounded-lg border border-[#DDE2DB] flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-[#4A5D4E] shrink-0" />
                        <span>Privacy Notice: Job description and resume text are parsed strictly in-memory to customize question generation.</span>
                      </div>

                      {/* Job Description TextArea */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-[#71716A] block">
                          Paste Target Job Description (JD)
                        </label>
                        <textarea
                          rows={4}
                          value={jdText}
                          onChange={(e) => setJdText(e.target.value)}
                          placeholder="Paste full job posting requirements, responsibilities, or technical tech stack here..."
                          className="w-full bg-white border border-[#E5E5E0] rounded-xl p-3 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E]"
                        />
                        {jdError && <p className="text-[11px] text-[#C84B31] font-semibold">{jdError}</p>}

                        <button
                          type="button"
                          onClick={handleParseJd}
                          disabled={isParsingJd || !jdText.trim()}
                          className="px-4 py-2 bg-[#4A5D4E] text-white rounded-lg text-xs font-bold hover:bg-[#3C4C3F] disabled:opacity-50 transition-all flex items-center gap-2"
                        >
                          {isParsingJd ? 'Analyzing JD...' : 'Analyze Job Description'}
                        </button>

                        {extractedJd && (
                          <div className="p-3 bg-white border border-[#E5E5E0] rounded-lg text-xs space-y-1">
                            <span className="font-bold text-[#3B7A57] flex items-center gap-1">
                              <FileCheck className="w-3.5 h-3.5" />
                              Job Analyzed: {extractedJd.roleTitle || 'Target Role'}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {extractedJd.requiredSkills?.map((s, i) => (
                                <span key={i} className="px-2 py-0.5 bg-[#F0F2EF] text-[#4A5D4E] rounded text-[10px] font-bold">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* PDF / Text Resume Upload */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-[#71716A] block">
                          Upload PDF or Text Resume (Optional)
                        </label>

                        <div className="relative border-2 border-dashed border-[#E5E5E0] rounded-xl p-4 text-center hover:bg-white transition-colors">
                          <input
                            type="file"
                            accept=".pdf,.txt"
                            onChange={handleResumeFileUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                          <div className="flex flex-col items-center gap-1.5 pointer-events-none">
                            <Upload className="w-5 h-5 text-[#4A5D4E]" />
                            <span className="text-xs font-bold text-[#1A1A1A]">
                              {resumeFileName ? `Selected: ${resumeFileName}` : 'Click or Drag & Drop PDF Resume'}
                            </span>
                            <span className="text-[10px] text-[#71716A]">Extracts technical skills and project context</span>
                          </div>
                        </div>

                        {isParsingResume && <p className="text-[11px] text-[#4A5D4E] font-bold">Parsing PDF Resume...</p>}
                        {resumeError && <p className="text-[11px] text-[#C84B31] font-semibold">{resumeError}</p>}

                        {extractedResume && (
                          <div className="p-3 bg-white border border-[#E5E5E0] rounded-lg text-xs space-y-1">
                            <span className="font-bold text-[#3B7A57] flex items-center gap-1">
                              <FileCheck className="w-3.5 h-3.5" />
                              Resume Extracted: {extractedResume.candidateName || 'Candidate Profile'}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {extractedResume.skills?.map((s, i) => (
                                <span key={i} className="px-2 py-0.5 bg-[#F0F2EF] text-[#4A5D4E] rounded text-[10px] font-bold">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Weak Areas Banner */}
                  {mode === 'weak_areas' && (
                    <div className="p-4 bg-[#F0F2EF] border border-[#DDE2DB] rounded-xl space-y-2 mt-4 text-xs">
                      <div className="flex items-center gap-2 font-bold text-[#4A5D4E]">
                        <Zap className="w-4 h-4 text-amber-500" />
                        Weak Area Practice Mode Activated
                      </div>
                      <p className="text-[#2D2D2D]">
                        Your next session will focus specifically on concepts where your previous scores were lowest:
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {recentWeaknesses.length > 0 ? (
                          recentWeaknesses.map((w, i) => (
                            <span key={i} className="px-2.5 py-1 bg-white text-[#C07D2B] border border-[#C07D2B]/30 rounded-md font-bold text-[11px]">
                              {w}
                            </span>
                          ))
                        ) : (
                          <span className="italic text-[#71716A]">No past weak areas recorded yet. Complete more questions first!</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Field 1: Target Role */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="target-role-input" className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] block">
                      1. Target Role
                    </label>
                    {isRoleDetectedFromJd && (
                      <span className="text-[11px] font-semibold text-[#3B7A57] bg-[#F0F2EF] px-2.5 py-0.5 rounded-full border border-[#DDE2DB] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#3B7A57]" />
                        Detected from job description
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Briefcase className="w-4 h-4 text-[#71716A]" />
                    </div>
                    <input
                      id="target-role-input"
                      type="text"
                      value={role}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRole(val);
                        setIsRoleDetectedFromJd(false);
                      }}
                      placeholder="e.g. Java Backend Developer, SDE-1, Data Engineer"
                      className="w-full pl-10 pr-4 py-3 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl text-sm font-semibold text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] text-[#71716A]">
                      <span className="font-semibold text-[#2D2D2D]">Examples:</span> SDE-1 · Java Backend Developer · Data Engineer · AI Engineer
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {exampleRoles.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => {
                            setRole(example);
                            setIsRoleDetectedFromJd(false);
                            const newFocus = getSuggestedFocusAreasForRole(example);
                            setFocusAreas(newFocus.slice(0, 4));
                          }}
                          className="px-2.5 py-1 bg-[#F8F9F8] hover:bg-[#F0F2EF] text-[#71716A] hover:text-[#1A1A1A] border border-[#E5E5E0] rounded-lg text-[11px] font-medium transition-colors"
                        >
                          + {example}
                        </button>
                      ))}
                    </div>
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
                    {getSuggestedFocusAreasForRole(role).map((tag) => {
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
                      className="flex-1 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#8A8A80] focus:outline-none focus:border-[#4A5D4E]"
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

                  <div className="space-y-4 text-xs">
                    <div>
                      <p className="text-[#71716A] font-medium">Target Role</p>
                      <p className="font-semibold text-[#1A1A1A] text-sm mt-0.5">{role}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[#71716A] font-medium">Level</p>
                        <p className="font-semibold text-[#4A5D4E] mt-0.5">{experienceLevel}</p>
                      </div>
                      <div>
                        <p className="text-[#71716A] font-medium">Type</p>
                        <p className="font-semibold text-[#4A5D4E] mt-0.5">{interviewType}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[#71716A] font-medium">Planned Questions</p>
                      <p className="font-semibold text-[#1A1A1A] mt-0.5">{totalQuestions} Questions</p>
                    </div>

                    <div>
                      <p className="text-[#71716A] font-medium">Focus Topics</p>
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

                  {targetingError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{targetingError}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3.5 rounded-xl font-bold text-white bg-[#4A5D4E] hover:bg-[#3C4C3F] shadow-lg shadow-[#4A5D4E]/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50 text-xs"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>{loadingMessage || 'Initializing Room...'}</span>
                        </div>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          Start Interview Room
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
