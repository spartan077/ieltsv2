import { useState, useEffect } from 'react';
import { UserProgress, UserAnswer } from '../types';
import { StorageService } from '../services/storage';

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadProgress();
  }, []);
  
  const loadProgress = async () => {
    try {
      const data = await StorageService.getProgress();
      setProgress(data);
    } catch (error) {
      console.error('Load progress error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const saveProgress = async (
    userId: string,
    lessonId: string,
    answers: UserAnswer[],
    score: number | null
  ) => {
    const newProgress: UserProgress = {
      id: `progress-${Date.now()}`,
      userId,
      lessonId,
      completed: true,
      score,
      answers,
      completedAt: new Date().toISOString(),
    };
    
    await StorageService.saveProgress(newProgress);
    await loadProgress();
    
    return newProgress;
  };
  
  const getProgressForLesson = (lessonId: string): UserProgress | null => {
    return progress.find(p => p.lessonId === lessonId) || null;
  };
  
  const getCompletedLessons = (): number => {
    return progress.filter(p => p.completed).length;
  };
  
  const getAverageScore = (): number => {
    const scores = progress
      .filter(p => p.score !== null)
      .map(p => p.score as number);
    
    if (scores.length === 0) return 0;
    
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  };
  
  return {
    progress,
    loading,
    saveProgress,
    getProgressForLesson,
    getCompletedLessons,
    getAverageScore,
    refreshProgress: loadProgress,
  };
}
