import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, Platform, Pressable, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Header, Button } from '../../components';
import { AudioRecorder, AudioPlayer, ChartRenderer } from '../../components';
import { GroqService } from '../../services/groq';
import { ChutesService } from '../../services/chutes';
import { LessonService } from '../../services/lessons';
import { useUser } from '../../hooks/useUser';
import { useProgress } from '../../hooks/useProgress';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { Lesson, Question, UserAnswer, SkillType } from '../../types';

export default function LessonScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, addXP } = useUser();
  const { saveProgress } = useProgress();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  // Audio states
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [recordedAudioUri, setRecordedAudioUri] = useState<string | null>(null);

  // Chart data
  const [chartData, setChartData] = useState<any>(null);

  // Loading state
  const [isLoadingLesson, setIsLoadingLesson] = useState(true);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

  useEffect(() => {
    loadLesson();
  }, [id]);

  useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (currentQuestion) {
      // Check if we need to generate TTS audio
      const isListeningQuestion = currentQuestion.type === 'fill-blank' || currentQuestion.type === 'multiple-choice';
      if (isListeningQuestion && GroqService.isConfigured()) {
        generateAudioForQuestion(currentQuestion);
      }
      // Parse chart data
      if (currentQuestion.imageData) {
        try {
          setChartData(JSON.parse(currentQuestion.imageData));
        } catch {
          setChartData(currentQuestion.imageData);
        }
      } else {
        setChartData(null);
      }
    }
  }, [currentQuestionIndex, questions]);

  const loadLesson = async () => {
    if (!id) return;

    setIsLoadingLesson(true);
    try {
      const lessonData = await LessonService.getLessonById(id);
      setLesson(lessonData);

      if (lessonData) {
        const questionsData = await LessonService.getQuestionsByLesson(id);
        setQuestions(questionsData);
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
    } finally {
      setIsLoadingLesson(false);
    }
  };

  const generateAudioForQuestion = async (question: Question) => {
    setIsGeneratingAudio(true);
    try {
      const audioBase64 = await GroqService.textToSpeechBase64(question.content);
      if (audioBase64) {
        setAudioUri(`data:audio/wav;base64,${audioBase64}`);
      }
    } catch (error) {
      console.error('Error generating audio:', error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || !user) return;

    const hasAnswer = currentAnswer.trim() || recordedAudioUri;
    if (!hasAnswer) {
      Alert.alert('No Answer', 'Please provide an answer before submitting.');
      return;
    }

    setIsEvaluating(true);

    try {
      let evaluation: { score: number; feedback: string };

      if (currentQuestion.type === 'speaking' && recordedAudioUri) {
        const transcription = await GroqService.speechToTextFromUri(recordedAudioUri);
        const answerText = transcription || currentAnswer;
        evaluation = await ChutesService.evaluateSpeaking(answerText, currentQuestion.content);
        evaluation = evaluation || await ChutesService.mockEvaluate(answerText);
      } else if (currentQuestion.type === 'essay' || currentQuestion.type === 'chart-description') {
        const taskType = currentQuestion.type === 'chart-description' ? 'task1' : 'task2';
        evaluation = await ChutesService.evaluateWriting(currentAnswer, currentQuestion.content, taskType);
        evaluation = evaluation || await ChutesService.mockEvaluate(currentAnswer);
      } else {
        const isCorrect = currentAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
        evaluation = {
          score: isCorrect ? 7 : 5,
          feedback: isCorrect ? 'Correct!' : `The correct answer is: ${currentQuestion.correctAnswer}`,
        };
      }

      const answer: UserAnswer = {
        questionId: currentQuestion.id,
        userAnswer: currentAnswer,
        isCorrect: evaluation.score >= 6,
        feedback: evaluation.feedback,
      };

      const updatedAnswers = [...userAnswers, answer];
      setUserAnswers(updatedAnswers);
      setCurrentAnswer('');

      if (currentQuestionIndex === questions.length - 1) {
        const avgScore = updatedAnswers.reduce((sum, a) => {
          const score = a.isCorrect ? 7 : 5;
          return sum + score;
        }, 0) / updatedAnswers.length;

        setFinalScore(avgScore);
        setFeedback(evaluation.feedback);
        setIsComplete(true);

        if (lesson) {
          await saveProgress(user.id, lesson.id, updatedAnswers, avgScore);
          await addXP(lesson.xpReward);
        }
      } else {
        setCurrentQuestionIndex(prev => prev + 1);
        setRecordedAudioUri(null);
      }
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', 'Could not submit answer. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleFinish = () => {
    router.back();
  };

  const handleRecordingComplete = (uri: string) => {
    setRecordedAudioUri(uri);
  };

  if (isLoadingLesson) {
    return (
      <Screen edges={['top']}>
        <Header title="Loading..." showBack={false} />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading lesson...</Text>
        </View>
      </Screen>
    );
  }

  if (!lesson || questions.length === 0) {
    return (
      <Screen edges={['top']}>
        <Header title="Lesson Not Found" showBack />
        <View style={styles.centerContent}>
          <MaterialIcons name="error-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyText}>This lesson could not be loaded.</Text>
          <Button title="Go Back" onPress={handleFinish} />
        </View>
      </Screen>
    );
  }

  if (isComplete) {
    return (
      <Screen edges={['top']}>
        <Header title="Lesson Complete" showBack={false} />
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.completeContainer}>
            <MaterialIcons name="check-circle" size={80} color={Colors.success} />
            <Text style={styles.completeTitle}>Great Job!</Text>
            <Text style={styles.completeScore}>
              Your Score: {finalScore?.toFixed(1)} / 9.0
            </Text>

            <View style={styles.xpCard}>
              <MaterialIcons name="star" size={32} color={Colors.accent} />
              <Text style={styles.xpText}>+{lesson.xpReward} XP</Text>
            </View>

            <View style={styles.feedbackCard}>
              <Text style={styles.feedbackTitle}>Feedback</Text>
              <Text style={styles.feedbackText}>{feedback}</Text>
            </View>

            <Button title="Continue" onPress={handleFinish} />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  const isSpeakingQuestion = currentQuestion?.type === 'speaking';
  const isWritingQuestion = currentQuestion?.type === 'essay' || currentQuestion?.type === 'chart-description';
  const isListeningQuestion = currentQuestion?.type === 'fill-blank' || currentQuestion?.type === 'multiple-choice';

  return (
    <Screen edges={['top']}>
      <Header title={lesson.title} showBack />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
              ]}
            />
          </View>
        </View>

        <View style={styles.badgeContainer}>
          <View style={[styles.badge, { backgroundColor: getSkillColor(lesson.skillType) + '20' }]}>
            <MaterialIcons name={getSkillIcon(lesson.skillType)} size={16} color={getSkillColor(lesson.skillType)} />
            <Text style={[styles.badgeText, { color: getSkillColor(lesson.skillType) }]}>
              {currentQuestion?.type || 'Question'}
            </Text>
          </View>
        </View>

        {isGeneratingAudio && (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.loadingCardText}>Generating audio...</Text>
          </View>
        )}

        {isListeningQuestion && audioUri && (
          <AudioPlayer
            audioUri={audioUri}
            title="Listen to the audio"
            autoPlay={false}
          />
        )}

        {chartData && <ChartRenderer data={chartData} />}

        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion?.content}</Text>
        </View>

        {isSpeakingQuestion && (
          <View style={styles.speakingSection}>
            <Text style={styles.sectionTitle}>Record Your Answer</Text>
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              maxDuration={60}
              disabled={isEvaluating}
            />
            {recordedAudioUri && (
              <AudioPlayer
                audioUri={recordedAudioUri}
                title="Your recording"
                style={{ marginTop: Spacing.md }}
              />
            )}
          </View>
        )}

        {!isSpeakingQuestion && (
          <View style={styles.answerSection}>
            <Text style={styles.answerLabel}>
              {isWritingQuestion ? 'Your Response' : 'Your Answer'}
            </Text>
            <TextInput
              style={styles.answerInput}
              value={currentAnswer}
              onChangeText={setCurrentAnswer}
              placeholder={isWritingQuestion ? 'Write your response here...' : 'Type your answer here...'}
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={isWritingQuestion ? 12 : 6}
            />
          </View>
        )}

        {currentQuestion?.options && (
          <View style={styles.optionsSection}>
            <Text style={styles.sectionTitle}>Select an Answer</Text>
            {currentQuestion.options.map((option, index) => (
              <Pressable
                key={index}
                style={[
                  styles.optionButton,
                  currentAnswer === option && styles.optionButtonSelected,
                ]}
                onPress={() => setCurrentAnswer(option)}
              >
                <MaterialIcons
                  name={currentAnswer === option ? 'radio-button-checked' : 'radio-button-unchecked'}
                  size={24}
                  color={currentAnswer === option ? Colors.primary : Colors.textMuted}
                />
                <Text style={[
                  styles.optionText,
                  currentAnswer === option && styles.optionTextSelected,
                ]}>
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Button
          title={currentQuestionIndex === questions.length - 1 ? "Submit & Finish" : "Submit Answer"}
          onPress={handleSubmitAnswer}
          disabled={(!currentAnswer.trim() && !recordedAudioUri) || isEvaluating}
          loading={isEvaluating}
        />

        <View style={styles.questionNav}>
          {currentQuestionIndex > 0 && (
            <Pressable
              onPress={() => setCurrentQuestionIndex(prev => prev - 1)}
              style={styles.navButton}
            >
              <MaterialIcons name="arrow-back" size={20} color={Colors.text} />
              <Text style={styles.navButtonText}>Previous</Text>
            </Pressable>
          )}
          {currentQuestionIndex < questions.length - 1 && (
            <Pressable
              onPress={() => setCurrentQuestionIndex(prev => prev + 1)}
              style={[styles.navButton, styles.navButtonNext]}
            >
              <Text style={styles.navButtonText}>Next</Text>
              <MaterialIcons name="arrow-forward" size={20} color={Colors.text} />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function getSkillColor(skillType: SkillType): string {
  const colors: Record<SkillType, string> = {
    listening: Colors.listening,
    reading: Colors.reading,
    writing: Colors.writing,
    speaking: Colors.speaking,
  };
  return colors[skillType] || Colors.primary;
}

function getSkillIcon(skillType: SkillType): 'headset' | 'menu-book' | 'edit' | 'mic' {
  const icons: Record<SkillType, 'headset' | 'menu-book' | 'edit' | 'mic'> = {
    listening: 'headset',
    reading: 'menu-book',
    writing: 'edit',
    speaking: 'mic',
  };
  return icons[skillType] || 'edit';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  emptyText: {
    fontSize: Typography.body,
    color: Colors.textMuted,
    textAlign: 'center',
    includeFontPadding: false,
  },
  progressContainer: {
    marginBottom: Spacing.lg,
  },
  progressText: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  badgeContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: Typography.bodySmall,
    fontWeight: Typography.semibold,
    includeFontPadding: false,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  loadingCardText: {
    fontSize: Typography.bodySmall,
    color: Colors.primary,
    includeFontPadding: false,
  },
  questionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  questionText: {
    fontSize: Typography.body,
    color: Colors.text,
    lineHeight: Typography.body * 1.6,
    includeFontPadding: false,
  },
  speakingSection: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  answerSection: {
    marginBottom: Spacing.lg,
  },
  answerLabel: {
    fontSize: Typography.body,
    fontWeight: Typography.medium,
    color: Colors.text,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  answerInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Typography.body,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  optionsSection: {
    marginBottom: Spacing.lg,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionButtonSelected: {
    backgroundColor: Colors.primary + '10',
    borderColor: Colors.primary,
  },
  optionText: {
    flex: 1,
    fontSize: Typography.body,
    color: Colors.text,
    includeFontPadding: false,
  },
  optionTextSelected: {
    color: Colors.primary,
    fontWeight: Typography.semibold,
  },
  questionNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
  },
  navButtonNext: {
    marginLeft: 'auto',
  },
  navButtonText: {
    fontSize: Typography.body,
    color: Colors.text,
    includeFontPadding: false,
  },
  completeContainer: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  completeTitle: {
    fontSize: Typography.h1,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginTop: Spacing.lg,
    includeFontPadding: false,
  },
  completeScore: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.primary,
    marginTop: Spacing.sm,
    includeFontPadding: false,
  },
  xpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accent + '20',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginVertical: Spacing.lg,
  },
  xpText: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.accent,
    includeFontPadding: false,
  },
  feedbackCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  feedbackTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  feedbackText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
});
