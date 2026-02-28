-- IELTS Master - Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- PROFILES TABLE (extends auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  track TEXT NOT NULL CHECK (track IN ('academic', 'general')),
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_xp INTEGER DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS profiles_email_idx ON public.profiles(email);
CREATE INDEX IF NOT EXISTS profiles_track_idx ON public.profiles(track);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, track)
  VALUES (
    NEW.id,
    NEW.email,
    'academic' -- Default track, user can change in onboarding
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- LESSONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_type TEXT NOT NULL CHECK (skill_type IN ('listening', 'reading', 'writing', 'speaking')),
  lesson_type TEXT NOT NULL CHECK (lesson_type IN ('micro', 'mock')),
  track TEXT NOT NULL CHECK (track IN ('academic', 'general', 'both')),
  title TEXT NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL, -- in seconds
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  xp_reward INTEGER DEFAULT 20,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes for lesson queries
CREATE INDEX IF NOT EXISTS lessons_skill_type_idx ON public.lessons(skill_type);
CREATE INDEX IF NOT EXISTS lessons_lesson_type_idx ON public.lessons(lesson_type);
CREATE INDEX IF NOT EXISTS lessons_track_idx ON public.lessons(track);
CREATE INDEX IF NOT EXISTS lessons_order_idx ON public.lessons("order");

-- Trigger for updated_at
CREATE TRIGGER update_lessons_updated_at
  BEFORE UPDATE ON public.lessons
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- QUESTIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'multiple-choice',
    'true-false-not-given',
    'fill-blank',
    'matching',
    'short-answer',
    'essay',
    'chart-description',
    'speaking'
  )),
  content TEXT NOT NULL,
  audio_url TEXT, -- URL to audio file for listening
  image_data JSONB, -- Chart data for writing task 1
  options JSONB, -- Array of options for multiple choice
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX IF NOT EXISTS questions_lesson_id_idx ON public.questions(lesson_id);
CREATE INDEX IF NOT EXISTS questions_type_idx ON public.questions(type);
CREATE INDEX IF NOT EXISTS questions_order_idx ON public.questions("order");

-- ============================================================================
-- USER PROGRESS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  score DECIMAL(3,1), -- IELTS band score 0.0-9.0
  answers JSONB DEFAULT '[]'::jsonb, -- Array of UserAnswer objects
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(user_id, lesson_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS user_progress_user_id_idx ON public.user_progress(user_id);
CREATE INDEX IF NOT EXISTS user_progress_lesson_id_idx ON public.user_progress(lesson_id);
CREATE INDEX IF NOT EXISTS user_progress_completed_idx ON public.user_progress(completed);

-- Trigger for updated_at
CREATE TRIGGER update_user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- DAILY STATS TABLE (for streaks and analytics)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.daily_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  lessons_completed INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  streak_day INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(user_id, date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS daily_stats_user_id_idx ON public.daily_stats(user_id);
CREATE INDEX IF NOT EXISTS daily_stats_date_idx ON public.daily_stats(date);

-- ============================================================================
-- MOCK TESTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.mock_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  track TEXT NOT NULL CHECK (track IN ('academic', 'general')),
  title TEXT NOT NULL,
  description TEXT,
  listening_lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  reading_lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  writing_lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  speaking_lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX IF NOT EXISTS mock_tests_track_idx ON public.mock_tests(track);

-- ============================================================================
-- MOCK TEST ATTEMPTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mock_test_id UUID NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
  listening_score DECIMAL(3,1),
  reading_score DECIMAL(3,1),
  writing_score DECIMAL(3,1),
  speaking_score DECIMAL(3,1),
  overall_score DECIMAL(3,1),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX IF NOT EXISTS mock_test_attempts_user_id_idx ON public.mock_test_attempts(user_id);
CREATE INDEX IF NOT EXISTS mock_test_attempts_mock_test_id_idx ON public.mock_test_attempts(mock_test_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_test_attempts ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read their own profile, update their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- User Progress: Users can read/write their own progress
CREATE POLICY "Users can view own progress"
  ON public.user_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON public.user_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON public.user_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- Daily Stats: Users can read/write their own stats
CREATE POLICY "Users can view own daily stats"
  ON public.daily_stats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily stats"
  ON public.daily_stats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily stats"
  ON public.daily_stats FOR UPDATE
  USING (auth.uid() = user_id);

-- Mock Test Attempts: Users can read/write their own attempts
CREATE POLICY "Users can view own mock test attempts"
  ON public.mock_test_attempts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mock test attempts"
  ON public.mock_test_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Lessons and Questions: Public read access (authenticated users)
CREATE POLICY "Authenticated users can view lessons"
  ON public.lessons FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view questions"
  ON public.questions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view mock tests"
  ON public.mock_tests FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================================
-- FUNCTIONS FOR STREAK MANAGEMENT
-- ============================================================================

-- Function to update streak when user completes a lesson
CREATE OR REPLACE FUNCTION update_user_streak(p_user_id UUID, p_xp_earned INTEGER)
RETURNS VOID AS $$
DECLARE
  v_last_active DATE;
  v_current_date DATE := CURRENT_DATE;
  v_current_streak INTEGER;
  v_new_streak INTEGER;
BEGIN
  -- Get user's last active date and current streak
  SELECT last_active_date, current_streak
  INTO v_last_active, v_current_streak
  FROM public.profiles
  WHERE id = p_user_id;

  -- Update total XP
  UPDATE public.profiles
  SET total_xp = total_xp + p_xp_earned
  WHERE id = p_user_id;

  -- Calculate new streak
  IF v_last_active IS NULL THEN
    -- First activity
    v_new_streak := 1;
  ELSEIF v_last_active = v_current_date - INTERVAL '1 day' THEN
    -- Consecutive day
    v_new_streak := v_current_streak + 1;
  ELSEIF v_last_active < v_current_date - INTERVAL '1 day' THEN
    -- Streak broken
    v_new_streak := 1;
  ELSE
    -- Same day, keep current streak
    v_new_streak := v_current_streak;
  END IF;

  -- Update profile
  UPDATE public.profiles
  SET
    last_active_date = v_current_date,
    current_streak = v_new_streak,
    longest_streak = GREATEST(longest_streak, v_new_streak)
  WHERE id = p_user_id;

  -- Update daily stats
  INSERT INTO public.daily_stats (user_id, date, lessons_completed, xp_earned, streak_day)
  VALUES (p_user_id, v_current_date, 1, p_xp_earned, v_new_streak)
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    lessons_completed = daily_stats.lessons_completed + 1,
    xp_earned = daily_stats.xp_earned + p_xp_earned,
    streak_day = v_new_streak;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Insert sample lessons
INSERT INTO public.lessons (skill_type, lesson_type, track, title, description, duration, difficulty, xp_reward, "order") VALUES
-- Listening micro-lessons
('listening', 'micro', 'both', 'Personal Information', 'Practice listening for names, numbers, and dates', 180, 'easy', 20, 1),
('listening', 'micro', 'both', 'Location & Directions', 'Understand conversations about places and directions', 180, 'medium', 20, 2),
('listening', 'mock', 'both', 'Full Listening Test', 'Complete IELTS Listening mock test with 4 sections', 1800, 'hard', 100, 1),

-- Reading micro-lessons
('reading', 'micro', 'both', 'True/False/Not Given', 'Master the most challenging question type', 180, 'medium', 20, 1),
('reading', 'micro', 'both', 'Sentence Completion', 'Practice skimming for specific information', 180, 'easy', 20, 2),
('reading', 'mock', 'both', 'Full Reading Test', 'Complete IELTS Reading mock test with 3 passages', 3600, 'hard', 100, 1),

-- Writing micro-lessons
('writing', 'micro', 'academic', 'Chart Description - Introduction', 'Learn to write compelling chart introductions', 180, 'easy', 20, 1),
('writing', 'micro', 'both', 'Essay Planning', 'Structure your Task 2 essay effectively', 180, 'medium', 20, 2),
('writing', 'mock', 'academic', 'Full Writing Test', 'Complete both Task 1 and Task 2', 3600, 'hard', 100, 1),
('writing', 'mock', 'general', 'Full Writing Test', 'Complete both Letter and Essay tasks', 3600, 'hard', 100, 1),

-- Speaking micro-lessons
('speaking', 'micro', 'both', 'Part 1: Introduction', 'Practice answering personal questions', 180, 'easy', 20, 1),
('speaking', 'micro', 'both', 'Part 1: Hobbies & Interests', 'Discuss your free time activities', 180, 'easy', 20, 2),
('speaking', 'mock', 'both', 'Full Speaking Test', 'Complete all three parts of the speaking test', 840, 'hard', 100, 1)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for user progress summary
CREATE OR REPLACE VIEW user_progress_summary AS
SELECT
  p.id AS user_id,
  p.track,
  p.total_xp,
  p.current_streak,
  COUNT(DISTINCT up.lesson_id) AS lessons_completed,
  AVG(up.score) AS average_score
FROM public.profiles p
LEFT JOIN public.user_progress up ON p.id = up.user_id AND up.completed = TRUE
GROUP BY p.id, p.track, p.total_xp, p.current_streak;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
