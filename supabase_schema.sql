-- AI Interview Coach - Supabase PostgreSQL Schema & RLS Policies

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Interviews Table
CREATE TABLE IF NOT EXISTS public.interviews (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  interview_type TEXT NOT NULL,
  question_count INT NOT NULL DEFAULT 5,
  start_time TIMESTAMPTZ DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  overall_score INT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'in_progress',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Interview Questions Table
CREATE TABLE IF NOT EXISTS public.interview_questions (
  id TEXT PRIMARY KEY,
  interview_id TEXT NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  question_number INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'standard',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Interview Responses Table
CREATE TABLE IF NOT EXISTS public.interview_responses (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  question_id TEXT NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript TEXT,
  clarity_score INT DEFAULT 0,
  technical_depth_score INT DEFAULT 0,
  relevance_score INT DEFAULT 0,
  overall_score INT DEFAULT 0,
  feedback TEXT,
  strengths TEXT[],
  weaknesses TEXT[],
  suggested_improvement TEXT,
  next_action TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. User Settings Table
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tts_voice TEXT DEFAULT 'Kore',
  microphone_delay INT DEFAULT 10,
  evaluation_strictness TEXT DEFAULT 'STANDARD',
  preferred_role TEXT DEFAULT 'Software Engineer',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Profiles
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for Interviews
CREATE POLICY "Users can read own interviews" ON public.interviews
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interviews" ON public.interviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interviews" ON public.interviews
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own interviews" ON public.interviews
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for Interview Questions
CREATE POLICY "Users can access questions belonging to their interviews" ON public.interview_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.interviews
      WHERE public.interviews.id = public.interview_questions.interview_id
      AND public.interviews.user_id = auth.uid()
    )
  );

-- RLS Policies for Interview Responses
CREATE POLICY "Users can access own responses" ON public.interview_responses
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for User Settings
CREATE POLICY "Users can access own settings" ON public.user_settings
  FOR ALL USING (auth.uid() = user_id);
