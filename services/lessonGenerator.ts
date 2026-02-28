import { ChutesService } from './chutes';
import type { Lesson, Question, SkillType, IELTSTrack } from '../types';

/**
 * Dynamic Lesson Generation Service
 * Uses LLM to generate lessons and questions on-demand
 */

export interface GenerationOptions {
  skillType: SkillType;
  track: IELTSTrack;
  difficulty: 'easy' | 'medium' | 'hard';
  count?: number;
}

class LessonGeneratorServiceClass {
  /**
   * Generate a listening lesson with TTS content
   */
  async generateListeningLesson(options: GenerationOptions): Promise<Lesson | null> {
    try {
      const prompt = this._getListeningPrompt(options);
      const response = await this._callLLM(prompt);

      if (!response) return null;

      const lesson = this._parseLessonResponse(response, {
        skillType: 'listening',
        lessonType: 'micro',
        track: options.track,
        difficulty: options.difficulty,
      });

      return lesson;
    } catch (error) {
      console.error('Error generating listening lesson:', error);
      return null;
    }
  }

  /**
   * Generate a reading lesson
   */
  async generateReadingLesson(options: GenerationOptions): Promise<Lesson | null> {
    try {
      const prompt = this._getReadingPrompt(options);
      const response = await this._callLLM(prompt);

      if (!response) return null;

      return this._parseLessonResponse(response, {
        skillType: 'reading',
        lessonType: 'micro',
        track: options.track,
        difficulty: options.difficulty,
      });
    } catch (error) {
      console.error('Error generating reading lesson:', error);
      return null;
    }
  }

  /**
   * Generate a writing lesson (Task 1 or Task 2)
   */
  async generateWritingLesson(options: GenerationOptions, taskType: 1 | 2 = 2): Promise<Lesson | null> {
    try {
      const prompt = this._getWritingPrompt(options, taskType);
      const response = await this._callLLM(prompt);

      if (!response) return null;

      const lesson = this._parseLessonResponse(response, {
        skillType: 'writing',
        lessonType: 'micro',
        track: options.track,
        difficulty: options.difficulty,
      });

      // For Task 1, generate chart data
      if (taskType === 1 && lesson) {
        const chartData = await this._generateChartData();
        if (lesson && chartData && lesson.questions && lesson.questions[0]) {
          lesson.questions[0].imageData = JSON.stringify(chartData);
        }
      }

      return lesson;
    } catch (error) {
      console.error('Error generating writing lesson:', error);
      return null;
    }
  }

  /**
   * Generate a speaking lesson
   */
  async generateSpeakingLesson(options: GenerationOptions): Promise<Lesson | null> {
    try {
      const prompt = this._getSpeakingPrompt(options);
      const response = await this._callLLM(prompt);

      if (!response) return null;

      return this._parseLessonResponse(response, {
        skillType: 'speaking',
        lessonType: 'micro',
        track: options.track,
        difficulty: options.difficulty,
      });
    } catch (error) {
      console.error('Error generating speaking lesson:', error);
      return null;
    }
  }

  /**
   * Generate a complete mock test with all 4 modules
   */
  async generateMockTest(track: IELTSTrack): Promise<{
    listening: Lesson | null;
    reading: Lesson | null;
    writing: Lesson | null;
    speaking: Lesson | null;
  }> {
    const [listening, reading, writing, speaking] = await Promise.all([
      this.generateListeningLesson({ skillType: 'listening', track, difficulty: 'medium' }),
      this.generateReadingLesson({ skillType: 'reading', track, difficulty: 'medium' }),
      this.generateWritingLesson({ skillType: 'writing', track, difficulty: 'medium' }, 2),
      this.generateSpeakingLesson({ skillType: 'speaking', track, difficulty: 'medium' }),
    ]);

    return { listening, reading, writing, speaking };
  }

  // ============ PRIVATE METHODS ============

  _getListeningPrompt(options: GenerationOptions): string {
    const topics = {
      easy: ['personal information', 'daily routines', 'basic directions'],
      medium: ['work situations', 'travel arrangements', 'campus life'],
      hard: ['academic lectures', 'complex discussions', 'technical explanations'],
    };

    const topic = topics[options.difficulty][Math.floor(Math.random() * topics[options.difficulty].length)];

    return `Generate an IELTS Listening exercise on the topic: ${topic}

Difficulty: ${options.difficulty}
Track: ${options.track}

Create 2-3 questions based on a short audio script. Include:
1. The audio script (what will be read by TTS)
2. Questions with correct answers

Format your response as JSON:
{
  "title": "Lesson title",
  "description": "Brief description",
  "audioScript": "The script to be read aloud (50-100 words)",
  "questions": [
    {
      "type": "fill-blank",
      "content": "Question text",
      "correctAnswer": "answer",
      "explanation": "Why this is correct"
    }
  ]
}`;
  }

  _getReadingPrompt(options: GenerationOptions): string {
    const topics = {
      easy: ['simple technology', 'basic science', 'everyday topics'],
      medium: ['environmental issues', 'health topics', 'social trends'],
      hard: ['academic research', 'complex theories', 'specialized subjects'],
    };

    const topic = topics[options.difficulty][Math.floor(Math.random() * topics[options.difficulty].length)];

    return `Generate an IELTS Reading exercise on: ${topic}

Difficulty: ${options.difficulty}
Track: ${options.track}

Create a short passage (150-200 words) and 2-3 questions including True/False/Not Given.

Format your response as JSON:
{
  "title": "Lesson title",
  "description": "Brief description",
  "passage": "The reading passage text",
  "questions": [
    {
      "type": "true-false-not-given",
      "content": "Statement about the passage",
      "correctAnswer": "True",
      "explanation": "Explanation"
    }
  ]
}`;
  }

  _getWritingPrompt(options: GenerationOptions, taskType: 1 | 2): string {
    if (taskType === 1) {
      return `Generate an IELTS Writing Task 1 exercise

Difficulty: ${options.difficulty}
Track: academic (this is Academic only)

Create a chart description task with sample data.

Format your response as JSON:
{
  "title": "Chart Description - [Type]",
  "description": "Describe the chart type",
  "instruction": "Write a 150-word report summarizing the information",
  "chartData": {
    "type": "bar|line|pie",
    "title": "Chart title",
    "data": [{"label": "x", "value": 123}]
  }
}`;
    }

    const topics = {
      easy: ['education', 'technology', 'health'],
      medium: ['environment', 'social media', 'work-life balance'],
      hard: ['globalization', 'government policies', 'ethical dilemmas'],
    };

    const topic = topics[options.difficulty][Math.floor(Math.random() * topics[options.difficulty].length)];

    return `Generate an IELTS Writing Task 2 essay question on: ${topic}

Difficulty: ${options.difficulty}

Format your response as JSON:
{
  "title": "Essay - ${topic}",
  "description": "Write a 250-word essay",
  "prompt": "The full essay question prompt"
}`;
  }

  _getSpeakingPrompt(options: GenerationOptions): string {
    const topics = {
      easy: ['hometown', 'family', 'free time'],
      medium: ['work/studies', 'hobbies', 'future plans'],
      hard: ['abstract concepts', 'opinions on issues', 'hypothetical situations'],
    };

    const topic = topics[options.difficulty][Math.floor(Math.random() * topics[options.difficulty].length)];

    return `Generate IELTS Speaking Part 1 questions on: ${topic}

Difficulty: ${options.difficulty}

Create 2-3 simple conversation questions.

Format your response as JSON:
{
  "title": "Speaking - ${topic}",
  "description": "Part 1 conversation practice",
  "questions": [
    {
      "type": "speaking",
      "content": "The question to ask",
      "explanation": "Tips for answering"
    }
  ]
}`;
  }

  async _callLLM(prompt: string): Promise<string | null> {
    try {
      const response = await fetch('https://llm.chutes.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.EXPO_PUBLIC_CHUTES_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'zai-org/GLM-5-TEE',
          messages: [
            { role: 'system', content: 'You are an IELTS exam content creator. Generate valid JSON responses only.' },
            { role: 'user', content: prompt }
          ],
          stream: false,
          max_tokens: 2048,
          temperature: 0.8,
        }),
      });

      if (!response.ok) {
        console.error('LLM API error:', response.status);
        return null;
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || null;
    } catch (error) {
      console.error('LLM call error:', error);
      return null;
    }
  }

  _parseLessonResponse(response: string, baseInfo: any): Lesson | null {
    try {
      // Extract JSON from the response (handle markdown code blocks)
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/) || response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;

      const data = JSON.parse(jsonMatch[1] || jsonMatch[0]);

      const lessonId = `${baseInfo.skillType.slice(0, 5)}-${Date.now()}`;

      const questions: Question[] = (data.questions || []).map((q: any, index: number) => ({
        id: `q-${lessonId}-${index}`,
        lessonId: lessonId,
        type: q.type || 'short-answer',
        content: q.content || q.prompt || data.passage || '',
        audioUrl: data.audioScript ? undefined : undefined,
        imageData: undefined,
        options: q.options || (q.type === 'true-false-not-given' ? ['True', 'False', 'Not Given'] : undefined),
        correctAnswer: q.correctAnswer || '',
        explanation: q.explanation || '',
        order: index,
      }));

      return {
        id: lessonId,
        skillType: baseInfo.skillType,
        lessonType: baseInfo.lessonType,
        track: baseInfo.track,
        title: data.title || `${baseInfo.skillType.charAt(0).toUpperCase() + baseInfo.skillType.slice(1)} Practice`,
        description: data.description || '',
        duration: 180,
        difficulty: baseInfo.difficulty,
        xpReward: 20,
        order: 1,
        questions, // Include questions directly for convenience
      } as any;
    } catch (error) {
      console.error('Error parsing lesson response:', error);
      return null;
    }
  }

  async _generateChartData(): Promise<any> {
    const types = ['line', 'bar', 'pie'];
    const type = types[Math.floor(Math.random() * types.length)];

    const topics = [
      { title: 'Internet Usage by Age Group', data: [45, 78, 92, 88, 65] },
      { title: 'Monthly Sales Figures', data: [120, 145, 132, 168, 189] },
      { title: 'Student Enrollment by Major', data: [450, 320, 280, 410] },
      { title: 'Temperature by Season', data: [22, 28, 15, 8] },
    ];

    const topic = topics[Math.floor(Math.random() * topics.length)];
    const years = ['2019', '2020', '2021', '2022', '2023'].slice(0, topic.data.length);

    if (type === 'line' || type === 'bar') {
      return {
        type,
        title: topic.title,
        data: topic.data.map((value, i) => ({
          year: years[i],
          value,
        })),
        xAxis: 'year',
        yAxis: 'value',
      };
    } else {
      return {
        type: 'pie',
        title: topic.title,
        data: [
          { label: 'Category A', value: topic.data[0] || 30 },
          { label: 'Category B', value: topic.data[1] || 25 },
          { label: 'Category C', value: topic.data[2] || 20 },
          { label: 'Category D', value: topic.data[3] || 15 },
          { label: 'Category E', value: topic.data[4] || 10 },
        ],
      };
    }
  }
}

// Export as singleton
export const LessonGeneratorService = new LessonGeneratorServiceClass();

// Helper function to get audio script for TTS
export function getAudioScriptForQuestion(question: Question): string {
  if (question.audioUrl) return question.audioUrl;

  // Generate a simple script based on question type
  switch (question.type) {
    case 'fill-blank':
      return `Listen carefully and fill in the blank. The answer is: ${question.correctAnswer}`;
    case 'multiple-choice':
      return `Listen and choose the correct option. The correct answer is: ${question.correctAnswer}`;
    default:
      return question.content;
  }
}
