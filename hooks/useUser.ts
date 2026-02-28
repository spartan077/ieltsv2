import { useState, useEffect } from 'react';
import { User, IELTSTrack } from '../types';
import { StorageService } from '../services/storage';

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadUser();
  }, []);
  
  const loadUser = async () => {
    try {
      const userData = await StorageService.getUser();
      setUser(userData);
    } catch (error) {
      console.error('Load user error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const createUser = async (email: string, track: IELTSTrack) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      track,
      currentStreak: 0,
      longestStreak: 0,
      totalXP: 0,
      createdAt: new Date().toISOString(),
      lastActiveDate: new Date().toISOString().split('T')[0],
    };
    
    await StorageService.saveUser(newUser);
    setUser(newUser);
    return newUser;
  };
  
  const updateUserStreak = async () => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    const lastActive = new Date(user.lastActiveDate);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
    
    let newStreak = user.currentStreak;
    
    if (diffDays === 0) {
      // Same day, no change
      return;
    } else if (diffDays === 1) {
      // Consecutive day
      newStreak += 1;
    } else {
      // Streak broken
      newStreak = 1;
    }
    
    const updated = await StorageService.updateUser({
      currentStreak: newStreak,
      longestStreak: Math.max(user.longestStreak, newStreak),
      lastActiveDate: today,
    });
    
    setUser(updated);
  };
  
  const addXP = async (amount: number) => {
    if (!user) return;
    
    const updated = await StorageService.updateUser({
      totalXP: user.totalXP + amount,
    });
    
    setUser(updated);
  };
  
  return {
    user,
    loading,
    createUser,
    updateUserStreak,
    addXP,
    refreshUser: loadUser,
  };
}
