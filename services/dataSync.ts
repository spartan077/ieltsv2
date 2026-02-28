import { supabase, isSupabaseConfigured, type DatabaseUserProgress, type DatabaseLesson, type DatabaseQuestion } from './supabaseClient';
import { StorageService } from './storage';
import type { UserProgress, Lesson, Question, UserAnswer } from '../types';

/**
 * Data Sync Service
 * Handles syncing between local storage and Supabase
 */
export const DataSyncService = {
  /**
   * Sync local progress to Supabase
   */
  async syncProgressToSupabase(userId: string): Promise<{ success: boolean; synced: number; error?: string }> {
    if (!isSupabaseConfigured) {
      return { success: false, synced: 0, error: 'Supabase not configured' };
    }

    try {
      const localProgress = await StorageService.getProgress();
      let syncedCount = 0;

      for (const progress of localProgress) {
        // Check if progress already exists in Supabase
        const { data: existing } = await supabase
          .from('user_progress')
          .select('id')
          .eq('user_id', userId)
          .eq('lesson_id', progress.lessonId)
          .single();

        const progressData = {
          user_id: userId,
          lesson_id: progress.lessonId,
          completed: progress.completed,
          score: progress.score?.toString() || null,
          answers: progress.answers,
          completed_at: progress.completedAt || null,
        };

        if (existing) {
          // Update existing
          const { error } = await supabase
            .from('user_progress')
            .update(progressData)
            .eq('id', existing.id);

          if (!error) syncedCount++;
        } else {
          // Insert new
          const { error } = await supabase
            .from('user_progress')
            .insert(progressData);

          if (!error) syncedCount++;
        }
      }

      return { success: true, synced: syncedCount };
    } catch (error: any) {
      console.error('Sync error:', error);
      return { success: false, synced: 0, error: error.message };
    }
  },

  /**
   * Fetch progress from Supabase and update local storage
   */
  async syncProgressFromSupabase(userId: string): Promise<{ success: boolean; fetched: number; error?: string }> {
    if (!isSupabaseConfigured) {
      return { success: false, fetched: 0, error: 'Supabase not configured' };
    }

    try {
      const { data: progressData, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        return { success: false, fetched: 0, error: error.message };
      }

      // Convert to local format and save
      const localProgress: UserProgress[] = (progressData || []).map((p: DatabaseUserProgress) => ({
        id: p.id,
        userId: p.user_id,
        lessonId: p.lesson_id,
        completed: p.completed,
        score: p.score ? parseFloat(p.score) : null,
        answers: p.answers || [],
        completedAt: p.completed_at || null,
      }));

      // Save to local storage
      for (const progress of localProgress) {
        await StorageService.saveProgress(progress);
      }

      return { success: true, fetched: localProgress.length };
    } catch (error: any) {
      console.error('Fetch error:', error);
      return { success: false, fetched: 0, error: error.message };
    }
  },

  /**
   * Save progress both locally and to Supabase
   */
  async saveProgress(
    userId: string,
    lessonId: string,
    answers: UserAnswer[],
    score: number,
    completed: boolean = true
  ): Promise<{ success: boolean; error?: string }> {
    const completedAt = completed ? new Date().toISOString() : null;

    const progress: UserProgress = {
      id: `${userId}-${lessonId}`,
      userId,
      lessonId,
      completed,
      score,
      answers,
      completedAt,
    };

    // Save locally first (always works)
    await StorageService.saveProgress(progress);

    // Try to sync to Supabase
    if (isSupabaseConfigured) {
      try {
        const { data: existing } = await supabase
          .from('user_progress')
          .select('id')
          .eq('user_id', userId)
          .eq('lesson_id', lessonId)
          .single();

        const progressData = {
          user_id: userId,
          lesson_id: lessonId,
          completed,
          score: score.toString(),
          answers,
          completed_at: completedAt,
        };

        if (existing) {
          await supabase
            .from('user_progress')
            .update(progressData)
            .eq('id', existing.id);
        } else {
          await supabase
            .from('user_progress')
            .insert(progressData);
        }

        // Update streak via RPC
        await supabase.rpc('update_user_streak', {
          p_user_id: userId,
          p_xp_earned: 20, // Would be dynamic based on lesson
        });
      } catch (error) {
        console.error('Error syncing to Supabase (saved locally):', error);
        // Don't fail, we have local save
      }
    }

    return { success: true };
  },

  /**
   * Fetch lessons from Supabase
   */
  async fetchLessons(skillType?: string, track?: string): Promise<{ success: boolean; lessons: Lesson[]; error?: string }> {
    // If Supabase is configured, fetch from there
    if (isSupabaseConfigured) {
      try {
        let query = supabase
          .from('lessons')
          .select('*')
          .order('order', { ascending: true });

        if (skillType) {
          query = query.eq('skill_type', skillType);
        }
        if (track && track !== 'both') {
          query = query.or(`track.eq.${track},track.eq.both`);
        }

        const { data, error } = await query;

        if (error) {
          return { success: false, lessons: [], error: error.message };
        }

        const lessons: Lesson[] = (data || []).map((l: DatabaseLesson) => ({
          id: l.id,
          skillType: l.skill_type,
          lessonType: l.lesson_type,
          track: l.track,
          title: l.title,
          description: l.description || '',
          duration: l.duration,
          difficulty: l.difficulty || 'medium',
          xpReward: l.xp_reward,
          order: l.order,
        }));

        return { success: true, lessons };
      } catch (error: any) {
        console.error('Error fetching lessons:', error);
      }
    }

    // Fall back to local mock data
    return { success: true, lessons: [] };
  },

  /**
   * Fetch questions for a lesson
   */
  async fetchQuestions(lessonId: string): Promise<{ success: boolean; questions: Question[]; error?: string }> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('questions')
          .select('*')
          .eq('lesson_id', lessonId)
          .order('order', { ascending: true });

        if (error) {
          return { success: false, questions: [], error: error.message };
        }

        const questions: Question[] = (data || []).map((q: DatabaseQuestion) => ({
          id: q.id,
          lessonId: q.lesson_id,
          type: q.type as any,
          content: q.content,
          audioUrl: q.audio_url || undefined,
          imageData: q.image_data || undefined,
          options: q.options || undefined,
          correctAnswer: q.correct_answer,
          explanation: q.explanation || '',
          order: q.order,
        }));

        return { success: true, questions };
      } catch (error: any) {
        console.error('Error fetching questions:', error);
      }
    }

    return { success: false, questions: [], error: 'Supabase not configured' };
  },

  /**
   * Full sync: upload local changes, download latest data
   */
  async fullSync(userId: string): Promise<{ success: boolean; uploaded: number; downloaded: number; error?: string }> {
    if (!isSupabaseConfigured) {
      return { success: false, uploaded: 0, downloaded: 0, error: 'Supabase not configured' };
    }

    try {
      // Upload local progress
      const uploadResult = await this.syncProgressToSupabase(userId);

      // Download latest progress
      const downloadResult = await this.syncProgressFromSupabase(userId);

      return {
        success: uploadResult.success && downloadResult.success,
        uploaded: uploadResult.synced,
        downloaded: downloadResult.fetched,
        error: uploadResult.error || downloadResult.error,
      };
    } catch (error: any) {
      return { success: false, uploaded: 0, downloaded: 0, error: error.message };
    }
  },
};
