// App Configuration

export const AppConfig = {
  // Daily Goals
  dailyLessonGoal: 5,
  dailyXPGoal: 100,
  
  // XP Rewards
  xpPerLesson: 20,
  xpPerMockTest: 100,
  xpStreakBonus: 10,
  
  // Lesson Timings
  microLessonDuration: 180, // 3 minutes in seconds
  
  // Mock Test Timings (in minutes)
  mockTestDurations: {
    listening: 30,
    reading: 60,
    writing: 60,
    speaking: 14,
  },
  
  // Speaking Module
  speakingRecordDuration: 45, // seconds
  
  // API Endpoints (will be set via env or constants)
  chutesApiUrl: 'https://llm.chutes.ai/v1/chat/completions',
  groqApiUrl: 'https://api.groq.com/openai/v1',
};

export const IELTSBands = [
  { score: 9.0, label: 'Expert' },
  { score: 8.5, label: 'Very Good' },
  { score: 8.0, label: 'Very Good' },
  { score: 7.5, label: 'Good' },
  { score: 7.0, label: 'Good' },
  { score: 6.5, label: 'Competent' },
  { score: 6.0, label: 'Competent' },
  { score: 5.5, label: 'Modest' },
  { score: 5.0, label: 'Modest' },
  { score: 4.5, label: 'Limited' },
  { score: 4.0, label: 'Limited' },
];

export const SkillModules = {
  listening: {
    name: 'Listening',
    icon: 'headset' as const,
    color: '#8B5CF6',
  },
  reading: {
    name: 'Reading',
    icon: 'menu-book' as const,
    color: '#3B82F6',
  },
  writing: {
    name: 'Writing',
    icon: 'edit' as const,
    color: '#EC4899',
  },
  speaking: {
    name: 'Speaking',
    icon: 'mic' as const,
    color: '#10B981',
  },
};
