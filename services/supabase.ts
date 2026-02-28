// Re-export from the new modular services
export { supabase, isSupabaseConfigured, checkConnection, getSession, getCurrentUser } from './supabaseClient';
export { AuthService } from './auth';
export { DataSyncService } from './dataSync';
export type {
  DatabaseProfile,
  DatabaseLesson,
  DatabaseQuestion,
  DatabaseUserProgress,
  DatabaseDailyStats,
} from './supabaseClient';
