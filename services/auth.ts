import { supabase, isSupabaseConfigured } from './supabaseClient';
import { StorageService } from './storage';
import type { User } from '../types';

/**
 * Authentication Service
 * Handles user auth, profile management, and session
 */
export const AuthService = {
  /**
   * Sign up a new user
   */
  async signUp(email: string, password: string, track: 'academic' | 'general' = 'academic'): Promise<{ success: boolean; error?: string; user?: User }> {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase is not configured. Using local storage mode.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Update profile with track
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ track })
          .eq('id', data.user.id);

        if (profileError) {
          console.error('Error updating profile track:', profileError);
        }

        const user: User = {
          id: data.user.id,
          email: data.user.email || email,
          track,
          currentStreak: 0,
          longestStreak: 0,
          totalXP: 0,
          createdAt: data.user.created_at || new Date().toISOString(),
          lastActiveDate: null,
        };

        // Also save locally for offline access
        await StorageService.saveUser(user);

        return { success: true, user };
      }

      return { success: false, error: 'Unknown error during sign up' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign in existing user
   */
  async signIn(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
    if (!isSupabaseConfigured) {
      // Fall back to local mock auth
      const mockUser: User = {
        id: 'local-user',
        email,
        track: 'academic',
        currentStreak: 1,
        longestStreak: 1,
        totalXP: 0,
        createdAt: new Date().toISOString(),
        lastActiveDate: new Date().toISOString().split('T')[0],
      };
      await StorageService.saveUser(mockUser);
      return { success: true, user: mockUser };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Fetch full profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        const user: User = {
          id: data.user.id,
          email: data.user.email || email,
          track: profile?.track || 'academic',
          currentStreak: profile?.current_streak || 0,
          longestStreak: profile?.longest_streak || 0,
          totalXP: profile?.total_xp || 0,
          createdAt: data.user.created_at || new Date().toISOString(),
          lastActiveDate: profile?.last_active_date || null,
        };

        // Sync to local storage for offline access
        await StorageService.saveUser(user);

        return { success: true, user };
      }

      return { success: false, error: 'Unknown error during sign in' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign out current user
   */
  async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { success: false, error: error.message };
      }

      // Clear local storage
      await StorageService.clearAll();

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User | null> {
    // Try Supabase first
    if (isSupabaseConfigured) {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          return {
            id: user.id,
            email: user.email || '',
            track: profile?.track || 'academic',
            currentStreak: profile?.current_streak || 0,
            longestStreak: profile?.longest_streak || 0,
            totalXP: profile?.total_xp || 0,
            createdAt: user.created_at || new Date().toISOString(),
            lastActiveDate: profile?.last_active_date || null,
          };
        }
      } catch (error) {
        console.error('Error fetching user from Supabase:', error);
      }
    }

    // Fall back to local storage
    return await StorageService.getUser();
  },

  /**
   * Update user profile
   */
  async updateProfile(updates: Partial<User>): Promise<{ success: boolean; error?: string; user?: User }> {
    const currentUser = await this.getCurrentUser();

    if (!currentUser) {
      return { success: false, error: 'No authenticated user' };
    }

    // Update locally
    const updatedUser = { ...currentUser, ...updates };
    await StorageService.saveUser(updatedUser);

    // Update in Supabase if configured
    if (isSupabaseConfigured) {
      try {
        const dbUpdates: any = {};

        if (updates.track) dbUpdates.track = updates.track;
        if (updates.currentStreak !== undefined) dbUpdates.current_streak = updates.currentStreak;
        if (updates.longestStreak !== undefined) dbUpdates.longest_streak = updates.longestStreak;
        if (updates.totalXP !== undefined) dbUpdates.total_xp = updates.totalXP;
        if (updates.lastActiveDate !== undefined) dbUpdates.last_active_date = updates.lastActiveDate;

        const { error } = await supabase
          .from('profiles')
          .update(dbUpdates)
          .eq('id', currentUser.id);

        if (error) {
          console.error('Error updating profile in Supabase:', error);
          // Don't fail, we have local update
        }
      } catch (error) {
        console.error('Error updating profile in Supabase:', error);
      }
    }

    return { success: true, user: updatedUser };
  },

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { data: { session } } = await supabase.auth.getSession();
      return !!session;
    }

    // Fall back to local storage check
    const user = await StorageService.getUser();
    return !!user;
  },

  /**
   * Add XP to user (handles streak updates)
   */
  async addXP(xp: number): Promise<{ success: boolean; error?: string; user?: User }> {
    const currentUser = await this.getCurrentUser();

    if (!currentUser) {
      return { success: false, error: 'No authenticated user' };
    }

    const newXP = currentUser.totalXP + xp;
    const today = new Date().toISOString().split('T')[0];

    // Calculate streak
    let newStreak = currentUser.currentStreak;
    if (currentUser.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      if (currentUser.lastActiveDate === yesterday) {
        newStreak += 1;
      } else if (currentUser.lastActiveDate !== today) {
        newStreak = 1;
      }
    }

    const updates: Partial<User> = {
      totalXP: newXP,
      currentStreak: newStreak,
      longestStreak: Math.max(currentUser.longestStreak, newStreak),
      lastActiveDate: today,
    };

    return await this.updateProfile(updates);
  },
};
