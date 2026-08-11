/**
 * AI Interview Coach - User Profile Page
 */
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useInterview } from '../context/InterviewContext';
import { User, Mail, Calendar, Award, BarChart2, Check, Edit2, Save, Sparkles, UserCheck } from 'lucide-react';
import { InterviewRole } from '../types';

const ROLES: InterviewRole[] = [
  'Java Backend Developer',
  'Python Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'Machine Learning Engineer',
  'Software Engineer',
];

export const ProfilePage: React.FC = () => {
  const { user, profile, updateProfile } = useAuth();
  const { history, setCurrentView } = useInterview();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
  const [preferredRole, setPreferredRole] = useState(profile?.preferred_role || 'Software Engineer');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const completedInterviews = history.filter((s) => s.status === 'COMPLETED');
  const totalCompleted = completedInterviews.length;
  const avgScore = totalCompleted > 0
    ? Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.totalScore || 0), 0) / totalCompleted)
    : 0;
  const bestScore = totalCompleted > 0
    ? Math.max(...completedInterviews.map((s) => s.totalScore || 0))
    : 0;

  const createdDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  const handleSave = async () => {
    await updateProfile(fullName, preferredRole);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 text-[#2D2D2D] space-y-8">
      {/* Top Banner */}
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-[#4A5D4E] text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-[#4A5D4E]/20">
            {profile?.full_name?.charAt(0).toUpperCase() || 'C'}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight flex items-center gap-2">
              {profile?.full_name || 'Candidate Profile'}
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#4A5D4E]/10 text-[#4A5D4E] border border-[#4A5D4E]/20">
                VERIFIED USER
              </span>
            </h1>
            <p className="text-xs text-[#71716A] flex items-center gap-2 font-medium">
              <Mail className="w-3.5 h-3.5 text-[#8A8A80]" />
              {profile?.email || user?.email}
              <span>•</span>
              <Calendar className="w-3.5 h-3.5 text-[#8A8A80]" />
              Joined {createdDate}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (isEditing) {
              handleSave();
            } else {
              setIsEditing(true);
            }
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm ${
            isEditing
              ? 'bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white'
              : 'bg-[#F5F5F2] hover:bg-[#EAEAE5] text-[#1A1A1A] border border-[#E5E5E0]'
          }`}
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          ) : (
            <>
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </>
          )}
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-[#4A5D4E]/10 border border-[#4A5D4E]/20 text-[#4A5D4E] text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-[#4A5D4E]" />
          <span>Profile updated successfully!</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
            <span>Interviews Completed</span>
            <Award className="w-4 h-4 text-[#4A5D4E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A1A]">{totalCompleted}</div>
        </div>

        <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
            <span>Average Score</span>
            <BarChart2 className="w-4 h-4 text-[#4A5D4E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A1A]">{avgScore}%</div>
        </div>

        <div className="bg-white border border-[#E5E5E0] p-5 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#71716A]">
            <span>Best Score</span>
            <Sparkles className="w-4 h-4 text-[#4A5D4E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A1A]">{bestScore}%</div>
        </div>
      </div>

      {/* Profile Information Form / Cards */}
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 shadow-sm space-y-6">
        <h2 className="text-base font-extrabold text-[#1A1A1A] tracking-tight border-b border-[#E5E5E0] pb-3">
          Account & Interview Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1A1A1A] block">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#4A5D4E]"
              />
            ) : (
              <div className="p-3 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl font-medium text-[#1A1A1A]">
                {profile?.full_name || 'Not specified'}
              </div>
            )}
          </div>

          {/* Email Address (Read Only) */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1A1A1A] block flex items-center gap-1.5">
              Email Address
              <span className="text-[10px] text-[#8A8A80] font-normal">(Read Only)</span>
            </label>
            <div className="p-3 bg-[#F0F2EF] border border-[#E5E5E0] rounded-xl font-medium text-[#71716A]">
              {profile?.email || user?.email}
            </div>
          </div>

          {/* Preferred Role */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="font-bold text-[#1A1A1A] block">Target Role Preference</label>
            {isEditing ? (
              <select
                value={preferredRole}
                onChange={(e) => setPreferredRole(e.target.value)}
                className="w-full bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#4A5D4E]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 bg-[#F8F9F8] border border-[#E5E5E0] rounded-xl font-medium text-[#1A1A1A]">
                {preferredRole}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="pt-4 border-t border-[#E5E5E0] flex items-center justify-between">
          <button
            onClick={() => setCurrentView('setup')}
            className="px-5 py-2.5 bg-[#4A5D4E] hover:bg-[#3C4C3F] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
          >
            Start Practice Session
          </button>
          <button
            onClick={() => setCurrentView('history')}
            className="px-5 py-2.5 bg-[#F5F5F2] hover:bg-[#EAEAE5] text-[#1A1A1A] font-bold text-xs rounded-xl border border-[#E5E5E0] transition-all"
          >
            View History & Reports
          </button>
        </div>
      </div>
    </div>
  );
};
