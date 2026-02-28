import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase Configuration
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured
export const isSupabaseConfigured = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;

// Create Supabase client with AsyncStorage for React Native
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types based on our schema
export interface DatabaseProfile {
  id: string;
  email: string;
  track: 'academic' | 'general';
  current_streak: number;
  longest_streak: number;
  total_xp: number;
  last_active_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseLesson {
  id: string;
  skill_type: 'listening' | 'reading' | 'writing' | 'speaking';
  lesson_type: 'micro' | 'mock';
  track: 'academic' | 'general' | 'both';
  title: string;
  description: string | null;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  xp_reward: number;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface DatabaseQuestion {
  id: string;
  lesson_id: string;
  type: string;
  content: string;
  audio_url: string | null;
  image_data: any;
  options: any;
  correct_answer: string;
  explanation: string | null;
  order: number;
  created_at: string;
}

export interface DatabaseUserProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  score: string | null; // Decimal stored as string
  answers: any; // JSONB
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseDailyStats {
  id: string;
  user_id: string;
  date: string;
  lessons_completed: number;
  xp_earned: number;
  streak_day: number;
  created_at: string;
}

// Helper function to check connection
export async function checkConnection(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  try {
    const { error } = await supabase.from('lessons').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
}

// Get current session
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) console.error('Error getting session:', error);
  return session;
}

// Get current user
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) console.error('Error getting user:', error);
  return user;
}

export default supabase;
