// Type Definitions

export type IELTSTrack = 'academic' | 'general';

export type SkillType = 'listening' | 'reading' | 'writing' | 'speaking';

export type LessonType = 'micro' | 'mock';

export type QuestionType = 
  | 'multiple-choice'
  | 'true-false-not-given'
  | 'fill-blank'
  | 'matching'
  | 'short-answer'
  | 'essay'
  | 'chart-description'
  | 'speaking';

export interface User {
  id: string;
  email: string;
  track: IELTSTrack;
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  createdAt: string;
  lastActiveDate: string;
}

export interface Lesson {
  id: string;
  skillType: SkillType;
  lessonType: LessonType;
  track: IELTSTrack | 'both';
  title: string;
  description: string;
  duration: number; // in seconds
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  order: number;
}

export interface Question {
  id: string;
  lessonId: string;
  type: QuestionType;
  content: string;
  audioUrl?: string;
  imageData?: string; // JSON for charts
  options?: string[];
  correctAnswer: string;
  explanation: string;
  order: number;
}

export interface UserProgress {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  score: number | null; // IELTS band score (0-9)
  answers: UserAnswer[];
  completedAt: string | null;
}

export interface UserAnswer {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  feedback?: string;
}

export interface DailyStats {
  date: string;
  lessonsCompleted: number;
  xpEarned: number;
  streakDay: number;
}

export interface MockTest {
  id: string;
  track: IELTSTrack;
  title: string;
  description: string;
  listeningLessonId: string;
  readingLessonId: string;
  writingLessonId: string;
  speakingLessonId: string;
}

export interface ChartData {
  type: 'line' | 'bar' | 'pie' | 'table';
  title: string;
  data: any; // Flexible JSON structure
  xAxis?: string;
  yAxis?: string;
}

export interface SpeakingQuestion {
  id: string;
  part: 1 | 2 | 3;
  question: string;
  followUpQuestions?: string[];
}
