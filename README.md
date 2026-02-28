# IELTS Master - Gamified Micro-Lessons App

A mobile-first IELTS preparation platform that breaks down the rigorous 2.45-hour IELTS exam into 3-minute daily micro-lessons, inspired by Duolingo's gamification mechanics.

## 🎯 Features

### ✅ Implemented Features

**Core App**
- ✅ **Onboarding with Track Selection**: Academic vs General Training
- ✅ **Home Dashboard**: Quick-access tiles for all four skills + mock tests
- ✅ **Gamification**: Daily streak tracking, XP points, progress stats
- ✅ **Unlimited Usage**: No hearts/energy system - study as much as you want

**Four Skill Modules**
- 🎧 **Listening**: Audio comprehension with Groq Orpheus TTS
- 📖 **Reading**: True/False/Not Given, sentence completion
- ✍️ **Writing**: Task 1 (chart description with visualization), Task 2 (essay)
- 🎤 **Speaking**: Part 1 interview with audio recording & Groq Whisper STT

**Test Features**
- ✅ **Micro-Lessons**: 3-minute focused exercises
- ✅ **Full Mock Tests**: Complete exam simulation with strict timers
- ✅ **Progress Tracking**: Lesson completion, IELTS band scores, stats
- ✅ **Auto-Submit**: Tests auto-submit when timer expires

**Backend & AI Integration**
- ✅ **Supabase**: Full PostgreSQL database with auth & RLS policies
- ✅ **Groq API**: Real TTS (Orpheus) & STT (Whisper-large-v3-turbo)
- ✅ **Chutes API**: AI-powered evaluation using GLM-5-TEE model
- ✅ **Data Sync**: Offline-first with automatic cloud sync
- ✅ **Audio Recording**: Full audio capture & playback with expo-av
- ✅ **Chart Visualization**: React Native Chart Kit for Writing Task 1

## 🛠️ Tech Stack

- **Frontend**: React Native, Expo 53, TypeScript
- **Routing**: Expo Router (file-based)
- **State**: Zustand + AsyncStorage
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **AI Services**:
  - Groq API (TTS: Orpheus-v1-English, STT: Whisper-large-v3-turbo)
  - Chutes API (LLM: zai-org/GLM-5-TEE)
- **Audio**: expo-av, expo-audio
- **Charts**: react-native-chart-kit

## 📁 Project Structure

```
├── app/                      # Expo Router screens
│   ├── index.tsx            # Splash/routing logic
│   ├── onboarding.tsx       # Track selection
│   ├── home.tsx             # Main dashboard
│   ├── skill/[type].tsx     # Skill lesson list
│   ├── lesson/[id].tsx      # Lesson player (with TTS/STT/Charts)
│   ├── mock-test/[id].tsx   # Full mock test flow with timers
│   ├── mock-tests.tsx       # Mock test list
│   └── profile.tsx          # User stats
├── components/              # Reusable UI components
│   ├── ui/                  # Button, SkillCard, StatCard
│   ├── layout/              # Screen, Header
│   ├── audio/               # AudioRecorder, AudioPlayer
│   ├── charts/              # ChartRenderer (line/bar/pie/table)
│   └── timers/              # MockTestTimer (with auto-submit)
├── services/                # Data layer
│   ├── supabaseClient.ts    # Supabase client & types
│   ├── supabase.ts          # Main exports (AuthService, DataSyncService)
│   ├── auth.ts              # Authentication & profile management
│   ├── dataSync.ts          # Offline sync service
│   ├── storage.ts           # Local storage fallback
│   ├── lessons.ts           # Lesson & question data
│   ├── groq.ts              # TTS/STT integration
│   └── chutes.ts            # LLM evaluation API
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Complete database schema
├── hooks/                   # Custom hooks
│   ├── useUser.ts           # User state & streak logic
│   └── useProgress.ts       # Lesson progress tracking
├── constants/               # Design system
│   ├── theme.ts             # Colors, typography, spacing
│   ├── config.ts            # App configuration
│   └── styles.ts            # Reusable styles
├── types/                   # TypeScript definitions
└── assets/                  # Images, fonts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator or Android Emulator (or Expo Go app)
- Supabase account
- Groq API key
- Chutes API key

### Installation

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on iOS
npx expo start --ios

# Run on Android
npx expo start --android

# Run on Web
npx expo start --web
```

### Environment Setup

The `.env` file is already configured with your API keys:

```env
# Supabase (Backend)
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Groq API (TTS & STT)
EXPO_PUBLIC_GROQ_API_KEY=gsk_xxxxxxxxxxxxxx

# Chutes AI (LLM Evaluation)
EXPO_PUBLIC_CHUTES_API_KEY=cpk_xxxxxxxxxxxxxx
```

### Supabase Setup

1. **Create a new Supabase project** at https://supabase.com
2. **Run the database schema**:
   - Go to SQL Editor in your Supabase dashboard
   - Copy the contents of `supabase/migrations/001_initial_schema.sql`
   - Run the SQL script

This will create:
- `profiles` table (extends auth.users)
- `lessons` table with sample data
- `questions` table
- `user_progress` table
- `daily_stats` table for streaks
- `mock_tests` table
- Row Level Security (RLS) policies
- Helper functions for streak management

3. **Update your `.env` file** with your Supabase URL and anon key

### API Key Setup

**Groq API** (for TTS/STT):
1. Get your API key at https://console.groq.com/keys
2. Add to `.env` as `EXPO_PUBLIC_GROQ_API_KEY`

**Chutes API** (for AI evaluation):
1. Get your API key at https://chutes.ai/
2. Add to `.env` as `EXPO_PUBLIC_CHUTES_API_KEY`

## 📊 Database Schema

### Core Tables

**profiles** (extends auth.users)
- Stores track selection (academic/general), streaks, XP

**lessons**
- Skill type, lesson type (micro/mock), duration, difficulty, XP rewards

**questions**
- Question type, content, audio_url, image_data (charts), options, answers

**user_progress**
- Completion status, IELTS band scores, answers (JSONB)

**daily_stats**
- Daily lesson counts, XP earned, streak tracking

**mock_tests** & **mock_test_attempts**
- Full test configuration and user results

### Key Features
- **RLS Policies**: Users can only access their own data
- **Auto-profile Creation**: New users get a profile automatically
- **Streak Function**: `update_user_streak()` handles streak calculations
- **Sample Data**: Includes initial lessons for testing

## 🎨 Component Guide

### Audio Components

**AudioRecorder**
```tsx
import { AudioRecorder } from '@/components/audio';

<AudioRecorder
  onRecordingComplete={(uri) => console.log('Recorded:', uri)}
  maxDuration={60}  // seconds
  disabled={false}
/>
```

**AudioPlayer**
```tsx
import { AudioPlayer } from '@/components/audio';

<AudioPlayer
  audioUri="data:audio/wav;base64,..."
  title="Listen to the audio"
  autoPlay={false}
/>
```

### Chart Components

**ChartRenderer**
```tsx
import { ChartRenderer } from '@/components/charts';

<ChartRenderer
  data={{
    type: 'line',  // or 'bar', 'pie', 'table'
    title: 'International Tourist Arrivals',
    data: [
      { year: '2010', arrivals: 950 },
      { year: '2015', arrivals: 1200 },
      { year: '2020', arrivals: 400 },
    ],
    xAxis: 'year',
    yAxis: 'arrivals',
  }}
/>
```

### Timer Components

**MockTestTimer**
```tsx
import { MockTestTimer } from '@/components/timers';

<MockTestTimer
  duration={1800}  // seconds
  isRunning={true}
  onComplete={() => console.log('Time up!')}
/>
```

## 🔧 Service Usage

### Authentication
```typescript
import { AuthService } from '@/services/supabase';

// Sign up
const { success, user, error } = await AuthService.signUp(
  'user@example.com',
  'password123',
  'academic'
);

// Sign in
const { success, user } = await AuthService.signIn(
  'user@example.com',
  'password123'
);

// Add XP (auto-updates streaks)
await AuthService.addXP(20);
```

### Groq TTS/STT
```typescript
import { GroqService } from '@/services/groq';

// Text-to-Speech
const audioBlob = await GroqService.textToSpeech(
  'Hello, welcome to IELTS Master!',
  { voice: 'hannah', responseFormat: 'wav' }
);

// Speech-to-Text
const transcription = await GroqService.speechToText(
  audioBlob,
  { model: 'whisper-large-v3-turbo', language: 'en' }
);
```

### Chutes Evaluation
```typescript
import { ChutesService } from '@/services/chutes';

// Evaluate Writing Task 1
const result = await ChutesService.evaluateWriting(
  userAnswer,
  questionPrompt,
  'task1'
);

// Evaluate Speaking
const result = await ChutesService.evaluateSpeaking(
  transcription,
  question
);
```

### Data Sync
```typescript
import { DataSyncService } from '@/services/supabase';

// Save progress (syncs to cloud automatically)
await DataSyncService.saveProgress(
  userId,
  lessonId,
  answers,
  score,
  true  // completed
);

// Full sync (upload local, download cloud)
const { uploaded, downloaded } = await DataSyncService.fullSync(userId);
```

## 🎨 Design System

### Colors
- **Background**: Dark theme (#0F0F14)
- **Surface**: Card backgrounds (#1A1A24)
- **Primary**: Indigo (#6366F1)
- **Accent**: Amber (#F59E0B) for XP/Streaks
- **Skills**:
  - Listening: Purple (#8B5CF6)
  - Reading: Blue (#3B82F6)
  - Writing: Pink (#EC4899)
  - Speaking: Green (#10B981)

### Typography
- Headings: 600-700 weight
- Body: 400-500 weight, 16px base
- Line height: 1.5-1.6 for readability

## 📝 Development Notes

### Offline-First Architecture
- All data saved locally to AsyncStorage
- Automatic sync to Supabase when online
- App works fully offline (except API calls)

### API Fallbacks
- If Groq/Chutes APIs fail, app uses mock functions
- If Supabase is unavailable, app uses local storage
- Graceful degradation ensures app always works

### Audio Handling
- TTS audio cached after generation
- Recordings saved to temp files
- Base64 encoding for cross-platform compatibility

### Chart Data Format
```typescript
interface ChartData {
  type: 'line' | 'bar' | 'pie' | 'table';
  title: string;
  data: Array<{ [key: string]: any }>;
  xAxis?: string;  // Key for x-axis labels
  yAxis?: string;  // Key for y-axis values
}
```

## 🔜 Future Enhancements

- [ ] Add more lesson types (matching, drag-drop)
- [ ] Implement Speaking Part 2 (cue card) with 1-min prep
- [ ] Implement Speaking Part 3 (follow-up questions)
- [ ] Add leaderboards and social features
- [ ] Advanced analytics and performance insights
- [ ] Spaced repetition for review
- [ ] Dark/Light theme toggle
- [ ] Pronunciation feedback (phoneme analysis)

## 📄 License

MIT License - feel free to use this project as a template for your own IELTS prep app!

## 🙏 Acknowledgments

- Inspired by Duolingo's gamification mechanics
- IELTS rubrics from official Cambridge materials
- Design inspiration from modern education apps
- Groq API for fast audio generation
- Chutes API for AI evaluation
