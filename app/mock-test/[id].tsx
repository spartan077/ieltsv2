import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Header, Button } from '../../components';
import { MockTestTimer } from '../../components/timers';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { LessonService } from '../../services/lessons';
import { useUser } from '../../hooks/useUser';
import type { Lesson, Question, UserAnswer } from '../../types';
import { Alert } from 'react-native';

// Module durations in seconds
const MODULE_DURATIONS = {
  listening: 1800,
  reading: 3600,
  writing: 3600,
  speaking: 840,
};

type ModuleType = 'listening' | 'reading' | 'writing' | 'speaking';
type TestState = 'intro' | 'test' | 'complete';

export default function MockTestScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, addXP } = useUser();

  // State
  const [testState, setTestState] = useState<TestState>('intro');
  const [currentModule, setCurrentModule] = useState<ModuleType>('listening');
  const [moduleComplete, setModuleComplete] = useState<{
    listening: boolean;
    reading: boolean;
    writing: boolean;
    speaking: boolean;
  }>({
    listening: false,
    reading: false,
    writing: false,
    speaking: false,
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [moduleScores, setModuleScores] = useState<Record<ModuleType, number | null>>({
    listening: null,
    reading: null,
    writing: null,
    speaking: null,
  });

  const moduleOrder: ModuleType[] = ['listening', 'reading', 'writing', 'speaking'];
  const currentDuration = MODULE_DURATIONS[currentModule];

  // Load questions when module changes
  useEffect(() => {
    if (testState === 'test' && currentModule) {
      loadModuleQuestions();
    }
  }, [currentModule, testState]);

  const loadModuleQuestions = async () => {
    try {
      // Get lessons for the current skill
      const lessons = await LessonService.getLessonsBySkill(currentModule, user?.track || 'academic');
      if (lessons.length > 0) {
        const lessonQuestions = await LessonService.getQuestionsByLesson(lessons[0].id);
        setQuestions(lessonQuestions);
        setCurrentQuestionIndex(0);
        setCurrentAnswer('');
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const handleStartModule = () => {
    setTestState('test');
    setTimerRunning(true);
  };

  const handleSubmitAnswer = () => {
    if (!currentAnswer.trim()) {
      Alert.alert('No Answer', 'Please provide an answer before submitting.');
      return;
    }

    const newAnswer: UserAnswer = {
      questionId: questions[currentQuestionIndex]?.id || `${currentModule}-${currentQuestionIndex}`,
      userAnswer: currentAnswer,
      isCorrect: true, // Simplified
    };

    const updatedAnswers = [...userAnswers, newAnswer];
    setUserAnswers(updatedAnswers);
    setCurrentAnswer('');

    // Move to next question or complete module
    if (currentQuestionIndex < (questions.length - 1)) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleCompleteModule();
    }
  };

  const handleCompleteModule = () => {
    setTimerRunning(false);

    // Calculate mock score
    const score = 6.0 + Math.random() * 2;
    const finalScore = Math.min(9, Math.round(score * 10) / 10);

    setModuleScores(prev => ({ ...prev, [currentModule]: finalScore }));
    setModuleComplete(prev => ({ ...prev, [currentModule]: true }));
    setUserAnswers([]);

    // Check if all modules complete
    const nextModuleIndex = moduleOrder.indexOf(currentModule) + 1;

    if (nextModuleIndex < moduleOrder.length) {
      Alert.alert(
        `${currentModule.charAt(0).toUpperCase() + currentModule.slice(1)} Complete!`,
        `Your score: ${finalScore.toFixed(1)}/9.0\n\nReady for the ${moduleOrder[nextModuleIndex]} module?`,
        [
          {
            text: 'Continue',
            onPress: () => {
              setCurrentModule(moduleOrder[nextModuleIndex]);
              setTestState('intro');
            },
          },
        ]
      );
    } else {
      setTestState('complete');
      addXP(100);
    }
  };

  const handleTimeUp = () => {
    setTimerRunning(false);
    Alert.alert(
      'Time is up!',
      'Your answers have been automatically submitted.',
      [
        {
          text: 'OK',
          onPress: () => handleCompleteModule(),
        },
      ]
    );
  };

  const getCurrentModuleTitle = () => {
    const titles = {
      listening: 'Listening Test',
      reading: 'Reading Test',
      writing: 'Writing Test',
      speaking: 'Speaking Test',
    };
    return titles[currentModule];
  };

  const getModuleIcon = () => {
    const icons = {
      listening: 'headset',
      reading: 'menu-book',
      writing: 'edit',
      speaking: 'mic',
    } as const;
    return icons[currentModule];
  };

  const getModuleColor = () => {
    const colors = {
      listening: Colors.listening,
      reading: Colors.reading,
      writing: Colors.writing,
      speaking: Colors.speaking,
    };
    return colors[currentModule];
  };

  // Intro Screen
  if (testState === 'intro') {
    return (
      <Screen edges={['top']}>
        <Header title={`Mock Test - ${currentModule.charAt(0).toUpperCase() + currentModule.slice(1)}`} showBack />

        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.moduleHeader, { backgroundColor: getModuleColor() + '20' }]}>
            <MaterialIcons name={getModuleIcon() as any} size={48} color={getModuleColor()} />
            <Text style={[styles.moduleTitle, { color: getModuleColor() }]}>
              {getCurrentModuleTitle()}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <MaterialIcons name="info-outline" size={24} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Instructions</Text>
              <Text style={styles.infoText}>
                • {Math.floor(currentDuration / 60)} minutes for this module{'\n'}
                • Questions loaded{'\n'}
                • You cannot skip questions{'\n'}
                • Answers auto-submit when time expires
              </Text>
            </View>
          </View>

          <View style={styles.modulesProgress}>
            <Text style={styles.progressTitle}>Test Progress</Text>
            {moduleOrder.map((module) => {
              const isComplete = moduleComplete[module];
              const isCurrent = module === currentModule;
              return (
                <View
                  key={module}
                  style={[
                    styles.moduleItem,
                    isCurrent && styles.moduleItemCurrent,
                  ]}
                >
                  <MaterialIcons
                    name={isComplete ? 'check-circle' : 'radio-button-unchecked'}
                    size={24}
                    color={isComplete ? Colors.success : isCurrent ? getModuleColor() : Colors.textMuted}
                  />
                  <Text style={[
                    styles.moduleItemText,
                    isCurrent && styles.moduleItemTextCurrent,
                  ]}>
                    {module.charAt(0).toUpperCase() + module.slice(1)}
                  </Text>
                </View>
              );
            })}
          </View>

          <Button
            title="Start Module"
            onPress={handleStartModule}
          />
        </ScrollView>
      </Screen>
    );
  }

  // Test Screen
  if (testState === 'test') {
    const currentQuestion = questions[currentQuestionIndex];
    const totalQuestions = Math.max(questions.length, 1);

    return (
      <Screen edges={['top']}>
        <Header title={getCurrentModuleTitle()} showBack={false} />

        <MockTestTimer
          duration={currentDuration}
          isRunning={timerRunning}
          onComplete={handleTimeUp}
          style={{ margin: Spacing.md }}
        />

        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Question Counter */}
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }
                ]}
              />
            </View>
          </View>

          {/* Question Card */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>
              {currentQuestion?.content || 'Loading question...'}
            </Text>
          </View>

          {/* Answer Input */}
          <View style={styles.answerSection}>
            <Text style={styles.answerLabel}>Your Answer</Text>
            <TextInput
              style={styles.answerInput}
              value={currentAnswer}
              onChangeText={setCurrentAnswer}
              placeholder="Type your answer here..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={6}
            />
          </View>

          {/* Question Navigation */}
          <View style={styles.questionNav}>
            {currentQuestionIndex > 0 && (
              <Pressable
                onPress={() => setCurrentQuestionIndex(prev => prev - 1)}
                style={styles.navButton}
              >
                <MaterialIcons name="arrow-back" size={24} color={Colors.text} />
                <Text style={styles.navButtonText}>Previous</Text>
              </Pressable>
            )}

            {currentQuestionIndex < (questions.length - 1) && questions.length > 0 && (
              <Pressable
                onPress={() => setCurrentQuestionIndex(prev => prev + 1)}
                style={[styles.navButton, styles.navButtonNext]}
              >
                <Text style={styles.navButtonText}>Next</Text>
                <MaterialIcons name="arrow-forward" size={24} color={Colors.text} />
              </Pressable>
            )}
          </View>

          <Button
            title={currentQuestionIndex === (questions.length - 1) || questions.length === 0 ? "Submit Module" : "Submit Answer"}
            onPress={handleSubmitAnswer}
            disabled={isSubmitting}
            loading={isSubmitting}
          />
        </ScrollView>
      </Screen>
    );
  }

  // Complete Screen
  if (testState === 'complete') {
    const overallScore = (
      ((moduleScores.listening || 0) +
        (moduleScores.reading || 0) +
        (moduleScores.writing || 0) +
        (moduleScores.speaking || 0)) / 4
    );

    return (
      <Screen edges={['top']}>
        <Header title="Mock Test Complete" showBack={false} />
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.completeContainer}>
            <MaterialIcons name="emoji-events" size={80} color={Colors.accent} />
            <Text style={styles.completeTitle}>Test Complete!</Text>

            <View style={styles.overallScoreCard}>
              <Text style={styles.overallScoreLabel}>Overall Band Score</Text>
              <Text style={styles.overallScore}>{overallScore.toFixed(1)}</Text>
            </View>

            {/* Module Scores */}
            <View style={styles.moduleScoresContainer}>
              {moduleOrder.map((module) => {
                const score = moduleScores[module];
                const icon = {
                  listening: 'headset',
                  reading: 'menu-book',
                  writing: 'edit',
                  speaking: 'mic',
                }[module] as any;
                const color = {
                  listening: Colors.listening,
                  reading: Colors.reading,
                  writing: Colors.writing,
                  speaking: Colors.speaking,
                }[module];

                return (
                  <View key={module} style={styles.moduleScoreCard}>
                    <MaterialIcons name={icon} size={32} color={color} />
                    <Text style={styles.moduleScoreTitle}>
                      {module.charAt(0).toUpperCase() + module.slice(1)}
                    </Text>
                    <Text style={styles.moduleScoreValue}>
                      {score ? score.toFixed(1) : '-'}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.xpCard}>
              <MaterialIcons name="star" size={32} color={Colors.accent} />
              <Text style={styles.xpText}>+100 XP</Text>
            </View>

            <Button
              title="Return to Dashboard"
              onPress={() => router.back()}
            />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
  },
  moduleHeader: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  moduleTitle: {
    fontSize: Typography.h1,
    fontWeight: Typography.bold,
    marginTop: Spacing.md,
    includeFontPadding: false,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  infoText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
  modulesProgress: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  progressTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
    includeFontPadding: false,
  },
  moduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  moduleItemCurrent: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  moduleItemText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  moduleItemTextCurrent: {
    color: Colors.text,
    fontWeight: Typography.semibold,
  },
  counterContainer: {
    marginBottom: Spacing.lg,
  },
  counterText: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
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
  questionNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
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
    marginBottom: Spacing.xl,
    includeFontPadding: false,
  },
  overallScoreCard: {
    backgroundColor: Colors.primary + '20',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
    minWidth: 200,
  },
  overallScoreLabel: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  overallScore: {
    fontSize: 72,
    fontWeight: Typography.bold,
    color: Colors.primary,
    includeFontPadding: false,
  },
  moduleScoresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  moduleScoreCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    minWidth: 100,
  },
  moduleScoreTitle: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    marginTop: Spacing.sm,
    includeFontPadding: false,
  },
  moduleScoreValue: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginTop: Spacing.xs,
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
    marginBottom: Spacing.lg,
  },
  xpText: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.accent,
    includeFontPadding: false,
  },
});
