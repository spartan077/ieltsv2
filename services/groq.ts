// Groq API Service for TTS and STT
// Documentation: https://console.groq.com/docs/text-to-speech

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

// Voice options for Orpheus TTS
export type OrpheusVoice =
  | 'austin'    | 'natasha'  | 'david'    | 'martha'
  | 'tate'      | 'summer'   | 'charlie'  | 'william'
  | 'thomas'    | 'jackson'  | 'henry'    | 'george'
  | 'emma'      | 'hannah'   | 'leah'     | 'mia'
  | 'charlotte' | 'lily'     | 'alyssa'   | 'ava'
  | 'avery'     | 'elizabeth'| 'eleanor'  | 'imogen'
  | ' Penelope' | 'troy'     | 'ray'      | 'darcy'
  | 'thea'      | 'nova'     | 'luna'     | 'ursula'
  | 'erin'      | 'sage'     | 'finley'   | 'jordan'
  | 'riley'     | 'quinn'    | 'blake'    | 'morgan'
  | 'casey'     | 'reese'    | 'skylar'   | 'river'
  | 'kai'       | 'alex'     | 'jamie'    | 'taylor'
  | 'cameron'   | 'blair'    | 'jordan'   | 'austen'
  | 'claire'    | 'rory'     | 'jessie';

// Whisper models for STT
export type WhisperModel =
  | 'whisper-large-v3'
  | 'whisper-large-v3-turbo'
  | 'whisper-small';

export interface TTSOptions {
  voice?: OrpheusVoice;
  responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac' | 'wav' | 'pcm16';
  speed?: number; // 0.25 to 4.0
}

export interface STTOptions {
  model?: WhisperModel;
  language?: string;
  prompt?: string; // Optional text to guide transcription
  temperature?: number; // 0.0 to 1.0
}

export const GroqService = {
  // ==========================================================================
  // TEXT-TO-SPEECH (TTS) - Using Orpheus Model
  // ==========================================================================

  /**
   * Convert text to speech using Groq's Orpheus TTS model
   * @param text - The text to convert to speech
   * @param options - Optional TTS configuration
   * @returns Promise<Blob | null> - Audio data as blob
   */
  async textToSpeech(
    text: string,
    options: TTSOptions = {}
  ): Promise<Blob | null> {
    if (!GROQ_API_KEY) {
      console.error('[Groq TTS] API key not configured');
      return null;
    }

    const {
      voice = 'hannah',
      responseFormat = 'wav',
      speed = 1.0
    } = options;

    try {
      const response = await fetch(`${GROQ_BASE_URL}/audio/speech`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'canopylabs/orpheus-v1-english',
          input: text,
          voice,
          response_format: responseFormat,
          speed,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Groq TTS] API error:', response.status, errorText);
        return null;
      }

      return await response.blob();
    } catch (error) {
      console.error('[Groq TTS] Request error:', error);
      return null;
    }
  },

  /**
   * Convert text to speech and return as base64 (for React Native compatibility)
   * @param text - The text to convert to speech
   * @param options - Optional TTS configuration
   * @returns Promise<string | null> - Base64 encoded audio data
   */
  async textToSpeechBase64(
    text: string,
    options: TTSOptions = {}
  ): Promise<string | null> {
    const blob = await this.textToSpeech(text, options);

    if (!blob) return null;

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string)?.split(',')[1] || null;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  },

  // ==========================================================================
  // SPEECH-TO-TEXT (STT) - Using Whisper Model
  // ==========================================================================

  /**
   * Convert audio to text using Groq's Whisper model
   * @param audioBlob - Audio data as blob
   * @param options - Optional STT configuration
   * @returns Promise<string | null> - Transcribed text
   */
  async speechToText(
    audioBlob: Blob,
    options: STTOptions = {}
  ): Promise<string | null> {
    if (!GROQ_API_KEY) {
      console.error('[Groq STT] API key not configured');
      return null;
    }

    const {
      model = 'whisper-large-v3-turbo', // Faster than large-v3
      language = 'en',
      prompt = '',
      temperature = 0
    } = options;

    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.wav');
      formData.append('model', model);
      formData.append('language', language);

      if (prompt) {
        formData.append('prompt', prompt);
      }
      if (temperature > 0) {
        formData.append('temperature', temperature.toString());
      }

      const response = await fetch(`${GROQ_BASE_URL}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Groq STT] API error:', response.status, errorText);
        return null;
      }

      const data = await response.json();
      return data.text || null;
    } catch (error) {
      console.error('[Groq STT] Request error:', error);
      return null;
    }
  },

  /**
   * Convert audio file from URI to text (React Native compatible)
   * @param audioUri - URI to audio file
   * @param options - Optional STT configuration
   * @returns Promise<string | null> - Transcribed text
   */
  async speechToTextFromUri(
    audioUri: string,
    options: STTOptions = {}
  ): Promise<string | null> {
    try {
      // For React Native, we need to fetch the file and convert to blob
      const response = await fetch(audioUri);
      const blob = await response.blob();

      return await this.speechToText(blob, options);
    } catch (error) {
      console.error('[Groq STT] URI to blob conversion error:', error);
      return null;
    }
  },

  // ==========================================================================
  // BATCH OPERATIONS
  // ==========================================================================

  /**
   * Generate TTS for multiple text segments in parallel
   * @param texts - Array of texts to convert
   * @param options - Optional TTS configuration
   * @returns Promise<(Blob | null)[]> - Array of audio blobs
   */
  async batchTextToSpeech(
    texts: string[],
    options: TTSOptions = {}
  ): Promise<(Blob | null)[]> {
    return Promise.all(
      texts.map(text => this.textToSpeech(text, options))
    );
  },

  // ==========================================================================
  // MOCK FUNCTIONS (for testing without API)
  // ==========================================================================

  /**
   * Mock TTS for development/testing
   * Returns null, UI should display text instead
   */
  async mockTextToSpeech(text: string): Promise<null> {
    console.log('[Mock TTS]:', text);
    return null;
  },

  /**
   * Mock STT for development/testing
   * Returns a sample transcription
   */
  async mockSpeechToText(): Promise<string> {
    return "This is a mocked transcription. My name is Sarah and I enjoy reading books in my free time.";
  },

  // ==========================================================================
  // UTILITY FUNCTIONS
  // ==========================================================================

  /**
   * Check if the Groq API is properly configured
   */
  isConfigured(): boolean {
    return !!GROQ_API_KEY && GROQ_API_KEY.length > 0;
  },

  /**
   * Get available voices for TTS
   */
  getAvailableVoices(): OrpheusVoice[] {
    return [
      'hannah', 'austin', 'troy', 'david', 'martha', 'tate',
      'summer', 'charlie', 'william', 'emma', 'natasha', 'leah',
      'mia', 'charlotte', 'lily', 'alyssa', 'ava', 'avery'
    ];
  },

  /**
   * Get available STT models
   */
  getAvailableModels(): WhisperModel[] {
    return [
      'whisper-large-v3',
      'whisper-large-v3-turbo',
      'whisper-small'
    ];
  },

  /**
   * Validate audio blob for STT
   * @param blob - Audio blob to validate
   * @returns true if valid
   */
  isValidAudioBlob(blob: Blob): boolean {
    const validTypes = [
      'audio/wav', 'audio/wave', 'audio/x-wav',
      'audio/mpeg', 'audio/mp3', 'audio/mp4',
      'audio/ogg', 'audio/webm', 'audio/flac'
    ];
    return validTypes.some(type => blob.type.includes(type.split('/')[1]));
  },
};

// Type exports for use in components
export type { TTSOptions, STTOptions };
