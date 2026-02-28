import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserProgress, DailyStats } from '../types';

// Local storage service for V1.0 (mocked backend)

const KEYS = {
  USER: 'user',
  PROGRESS: 'progress',
  DAILY_STATS: 'daily_stats',
  ONBOARDING_COMPLETE: 'onboarding_complete',
};

export const StorageService = {
  // User
  async getUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  
  async saveUser(user: User): Promise<void> {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  
  async updateUser(updates: Partial<User>): Promise<User | null> {
    const user = await this.getUser();
    if (!user) return null;
    
    const updated = { ...user, ...updates };
    await this.saveUser(updated);
    return updated;
  },
  
  // Progress
  async getProgress(): Promise<UserProgress[]> {
    const data = await AsyncStorage.getItem(KEYS.PROGRESS);
    return data ? JSON.parse(data) : [];
  },
  
  async saveProgress(progress: UserProgress): Promise<void> {
    const allProgress = await this.getProgress();
    const index = allProgress.findIndex(
      p => p.lessonId === progress.lessonId
    );
    
    if (index >= 0) {
      allProgress[index] = progress;
    } else {
      allProgress.push(progress);
    }
    
    await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(allProgress));
  },
  
  async getProgressForLesson(lessonId: string): Promise<UserProgress | null> {
    const allProgress = await this.getProgress();
    return allProgress.find(p => p.lessonId === lessonId) || null;
  },
  
  // Daily Stats
  async getDailyStats(): Promise<DailyStats[]> {
    const data = await AsyncStorage.getItem(KEYS.DAILY_STATS);
    return data ? JSON.parse(data) : [];
  },
  
  async updateDailyStats(date: string, lessonsCompleted: number, xpEarned: number): Promise<void> {
    const stats = await this.getDailyStats();
    const index = stats.findIndex(s => s.date === date);
    
    if (index >= 0) {
      stats[index].lessonsCompleted += lessonsCompleted;
      stats[index].xpEarned += xpEarned;
    } else {
      stats.push({
        date,
        lessonsCompleted,
        xpEarned,
        streakDay: 1,
      });
    }
    
    await AsyncStorage.setItem(KEYS.DAILY_STATS, JSON.stringify(stats));
  },
  
  // Onboarding
  async isOnboardingComplete(): Promise<boolean> {
    const value = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return value === 'true';
  },
  
  async setOnboardingComplete(): Promise<void> {
    await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
  },
  
  // Clear all (for testing)
  async clearAll(): Promise<void> {
    await AsyncStorage.clear();
  },
};
