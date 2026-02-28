// Chutes AI API Service for LLM Evaluation

const CHUTES_API_KEY = process.env.EXPO_PUBLIC_CHUTES_API_KEY || '';
const CHUTES_API_URL = 'https://llm.chutes.ai/v1/chat/completions';

interface ChutesMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const ChutesService = {
  async evaluateWriting(
    userAnswer: string,
    questionPrompt: string,
    taskType: 'task1' | 'task2'
  ): Promise<{ score: number; feedback: string } | null> {
    const systemPrompt = taskType === 'task1'
      ? `You are an IELTS Writing Task 1 examiner. Evaluate the response based on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Range. Provide a band score (0-9) and brief feedback.`
      : `You are an IELTS Writing Task 2 examiner. Evaluate the essay based on Task Response, Coherence & Cohesion, Lexical Resource, and Grammatical Range. Provide a band score (0-9) and brief feedback.`;
    
    const messages: ChutesMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Question: ${questionPrompt}\n\nStudent Answer: ${userAnswer}\n\nProvide evaluation in format:\nScore: X.X\nFeedback: [your feedback]` },
    ];
    
    try {
      const result = await this.chat(messages);
      
      if (result) {
        const scoreMatch = result.match(/Score:\s*(\d+\.?\d*)/i);
        const feedbackMatch = result.match(/Feedback:\s*(.+)/is);
        
        const score = scoreMatch ? parseFloat(scoreMatch[1]) : 5.0;
        const feedback = feedbackMatch ? feedbackMatch[1].trim() : result;
        
        return { score, feedback };
      }
      
      return null;
    } catch (error) {
      console.error('Writing evaluation error:', error);
      return null;
    }
  },
  
  async evaluateSpeaking(
    transcription: string,
    question: string
  ): Promise<{ score: number; feedback: string } | null> {
    const systemPrompt = `You are an IELTS Speaking examiner. Evaluate the response based on Fluency & Coherence, Lexical Resource, Grammatical Range, and Pronunciation (inferred from transcription). Provide a band score (0-9) and brief feedback.`;
    
    const messages: ChutesMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Question: ${question}\n\nTranscription: ${transcription}\n\nProvide evaluation in format:\nScore: X.X\nFeedback: [your feedback]` },
    ];
    
    try {
      const result = await this.chat(messages);
      
      if (result) {
        const scoreMatch = result.match(/Score:\s*(\d+\.?\d*)/i);
        const feedbackMatch = result.match(/Feedback:\s*(.+)/is);
        
        const score = scoreMatch ? parseFloat(scoreMatch[1]) : 5.0;
        const feedback = feedbackMatch ? feedbackMatch[1].trim() : result;
        
        return { score, feedback };
      }
      
      return null;
    } catch (error) {
      console.error('Speaking evaluation error:', error);
      return null;
    }
  },
  
  // Core chat function
  async chat(messages: ChutesMessage[]): Promise<string | null> {
    try {
      const response = await fetch(CHUTES_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${CHUTES_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'zai-org/GLM-5-TEE',
          messages,
          stream: false,
          max_tokens: 1024,
          temperature: 0.7,
        }),
      });
      
      if (!response.ok) {
        console.error('Chutes API error:', response.status);
        return null;
      }
      
      const data = await response.json();
      return data.choices?.[0]?.message?.content || null;
    } catch (error) {
      console.error('Chutes API error:', error);
      return null;
    }
  },
  
  // Mock evaluation for V1.0
  async mockEvaluate(userAnswer: string): Promise<{ score: number; feedback: string }> {
    const wordCount = userAnswer.split(' ').length;
    const score = Math.min(9, 4 + Math.floor(wordCount / 20));
    
    return {
      score,
      feedback: `Good effort! Your response shows ${score >= 6 ? 'competent' : 'developing'} language skills. ${wordCount >= 50 ? 'Good length.' : 'Try to expand your answer.'} Focus on using varied vocabulary and complex sentence structures.`,
    };
  },
};
