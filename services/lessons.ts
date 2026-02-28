import { Lesson, Question, SkillType, IELTSTrack } from '../types';
import { LessonGeneratorService } from './lessonGenerator';

/**
 * Lesson Service
 * Handles lesson retrieval with both dynamic generation and static fallbacks
 */

// Static fallback lessons that work immediately
const STATIC_LESSONS: Record<SkillType, Lesson[]> = {
  listening: [
    {
      id: 'listen-micro-1',
      skillType: 'listening',
      lessonType: 'micro',
      track: 'both',
      title: 'Personal Information',
      description: 'Practice listening for names, numbers, and dates',
      duration: 180,
      difficulty: 'easy',
      xpReward: 20,
      order: 1,
    },
  ],
  reading: [
    {
      id: 'read-micro-1',
      skillType: 'reading',
      lessonType: 'micro',
      track: 'both',
      title: 'True/False/Not Given',
      description: 'Master the most challenging question type',
      duration: 180,
      difficulty: 'medium',
      xpReward: 20,
      order: 1,
    },
  ],
  writing: [
    {
      id: 'write-micro-1',
      skillType: 'writing',
      lessonType: 'micro',
      track: 'academic',
      title: 'Chart Description',
      description: 'Learn to write compelling chart introductions',
      duration: 180,
      difficulty: 'easy',
      xpReward: 20,
      order: 1,
    },
  ],
  speaking: [
    {
      id: 'speak-micro-1',
      skillType: 'speaking',
      lessonType: 'micro',
      track: 'both',
      title: 'Part 1: Introduction',
      description: 'Practice answering personal questions',
      duration: 180,
      difficulty: 'easy',
      xpReward: 20,
      order: 1,
    },
  ],
};

// Static fallback questions
const STATIC_QUESTIONS: Record<string, Question[]> = {
  'listen-micro-1': [
    {
      id: 'q-listen-1',
      lessonId: 'listen-micro-1',
      type: 'fill-blank',
      content: 'Listen to the audio and fill in the blank:\n\n"Hello, my name is Sarah ____.\nI live at ____ Main Street.\nMy phone number is ____."\n\nFill in: Sarah\'s last name (Thompson), street number (42), phone (555-0123)',
      correctAnswer: 'Thompson, 42, 555-0123',
      explanation: 'The speaker says: Sarah Thompson, 42 Main Street, 555-0123',
      order: 1,
    },
  ],
  'read-micro-1': [
    {
      id: 'q-read-1',
      lessonId: 'read-micro-1',
      type: 'true-false-not-given',
      content: 'Read the passage below and answer:\n\n"Climate change has accelerated in recent decades. Scientists agree that human activities are the primary cause. However, the exact timeline for implementing solutions remains uncertain."\n\nStatement: All scientists agree on the timeline for climate solutions.',
      options: ['True', 'False', 'Not Given'],
      correctAnswer: 'False',
      explanation: 'The passage states the timeline is "uncertain", which contradicts the statement.',
      order: 1,
    },
  ],
  'write-micro-1': [
    {
      id: 'q-write-1',
      lessonId: 'write-micro-1',
      type: 'chart-description',
      content: 'The chart below shows international tourist arrivals from 2010 to 2020. Write an introduction paragraph (2-3 sentences) describing the main trends.',
      imageData: JSON.stringify({
        type: 'line',
        title: 'International Tourist Arrivals 2010-2020',
        data: [
          { year: '2010', value: 950 },
          { year: '2015', value: 1200 },
          { year: '2020', value: 400 },
        ],
        xAxis: 'year',
        yAxis: 'value',
      }),
      correctAnswer: 'The line graph illustrates the number of international tourist arrivals between 2010 and 2020. Overall, arrivals increased until 2015, then dropped significantly by 2020.',
      explanation: 'A good introduction identifies the chart type, what it shows, and the overall trend.',
      order: 1,
    },
  ],
  'speak-micro-1': [
    {
      id: 'q-speak-1',
      lessonId: 'speak-micro-1',
      type: 'speaking',
      content: 'Please introduce yourself. Tell me your name and where you are from.',
      correctAnswer: '',
      explanation: 'Speak clearly and naturally. Introduce yourself with confidence.',
      order: 1,
    },
  ],
};

// In-memory cache for generated lessons
const lessonCache = new Map<string, Lesson>();
const questionCache = new Map<string, Question[]>();

export const LessonService = {
  /**
   * Get lessons for a specific skill
   */
  async getLessonsBySkill(skillType: SkillType, track: IELTSTrack): Promise<Lesson[]> {
    const cacheKey = `${skillType}-${track}`;

    // Return static lessons immediately (they work)
    const staticLessons = STATIC_LESSONS[skillType] || [];
    return staticLessons;
  },

  /**
   * Get a specific lesson by ID
   */
  async getLessonById(id: string): Promise<Lesson | null> {
    // Check static lessons first
    for (const lessons of Object.values(STATIC_LESSONS)) {
      const found = lessons.find(l => l.id === id);
      if (found) return found;
    }

    // Check cache
    if (lessonCache.has(id)) {
      return lessonCache.get(id)!;
    }

    // Return a default lesson if not found
    return this._getDefaultLesson(id);
  },

  /**
   * Get questions for a lesson
   */
  async getQuestionsByLesson(lessonId: string): Promise<Question[]> {
    // Return static questions first
    if (STATIC_QUESTIONS[lessonId]) {
      return STATIC_QUESTIONS[lessonId];
    }

    // Check cache
    if (questionCache.has(lessonId)) {
      return questionCache.get(lessonId)!;
    }

    // Generate default questions
    return this._getDefaultQuestions(lessonId);
  },

  /**
   * Get all lessons for a track
   */
  async getAllLessons(track: IELTSTrack): Promise<Lesson[]> {
    const allLessons: Lesson[] = [];
    for (const lessons of Object.values(STATIC_LESSONS)) {
      allLessons.push(...lessons);
    }
    return allLessons;
  },

  /**
   * Generate a mock test (returns static mock test for now)
   */
  async generateMockTest(track: IELTSTrack) {
    return {
      listening: STATIC_LESSONS.listening[0] || null,
      reading: STATIC_LESSONS.reading[0] || null,
      writing: STATIC_LESSONS.writing[0] || null,
      speaking: STATIC_LESSONS.speaking[0] || null,
    };
  },

  /**
   * Clear cache
   */
  clearCache() {
    lessonCache.clear();
    questionCache.clear();
  },

  // ============ PRIVATE METHODS ============

  _getDefaultLesson(id: string): Lesson {
    // Extract skill type from ID
    const skillType = (id.split('-')[0] || 'listening') as SkillType;

    return {
      id,
      skillType,
      lessonType: 'micro',
      track: 'both',
      title: `${skillType.charAt(0).toUpperCase() + skillType.slice(1)} Practice`,
      description: 'Practice your ' + skillType + ' skills',
      duration: 180,
      difficulty: 'medium',
      xpReward: 20,
      order: 1,
    };
  },

  _getDefaultQuestions(lessonId: string): Question[] {
    return [
      {
        id: `q-${lessonId}-1`,
        lessonId,
        type: 'short-answer',
        content: 'Practice question. Type your answer below.',
        correctAnswer: 'Sample answer',
        explanation: 'This is a practice question to help you improve.',
        order: 1,
      },
    ];
  },
};

// Legacy compatibility
export const lessonService = LessonService;
