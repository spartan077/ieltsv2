import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Header } from '../../components';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { SkillModules } from '../../constants/config';
import { LessonService } from '../../services/lessons';
import { useUser } from '../../hooks/useUser';
import { useProgress } from '../../hooks/useProgress';
import { Lesson, SkillType } from '../../types';

export default function SkillScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: SkillType }>();
  const { user } = useUser();
  const { getProgressForLesson } = useProgress();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLessons();
  }, [user, type]);

  const loadLessons = async () => {
    if (!user || !type) return;

    setIsLoading(true);
    try {
      const skillLessons = await LessonService.getLessonsBySkill(type, user.track);
      setLessons(skillLessons);
    } catch (error) {
      console.error('Error loading lessons:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const skillInfo = type ? SkillModules[type] : null;

  if (!skillInfo || !user) {
    return null;
  }

  const handleLessonPress = (lessonId: string) => {
    router.push(`/lesson/${lessonId}`);
  };

  return (
    <Screen edges={['top']}>
      <Header title={skillInfo.name} showBack />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.skillHeader, { backgroundColor: skillInfo.color + '20' }]}>
          <MaterialIcons name={skillInfo.icon} size={48} color={skillInfo.color} />
          <Text style={styles.skillTitle}>{skillInfo.name}</Text>
          <Text style={styles.skillDesc}>
            {type === 'listening' && 'Master audio comprehension with focused practice'}
            {type === 'reading' && 'Improve reading speed and accuracy'}
            {type === 'writing' && 'Learn to write high-scoring responses'}
            {type === 'speaking' && 'Build confidence in spoken English'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Micro-Lessons (3 min each)</Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading lessons...</Text>
            </View>
          ) : (
            lessons.map((lesson, index) => {
              const progress = getProgressForLesson(lesson.id);
              const isCompleted = progress?.completed || false;
              const score = progress?.score;

              return (
                <Pressable
                  key={lesson.id}
                  onPress={() => handleLessonPress(lesson.id)}
                  style={({ pressed }) => [
                    styles.lessonCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.lessonNumber, { backgroundColor: skillInfo.color }]}>
                    <MaterialIcons name={skillInfo.icon} size={20} color={Colors.text} />
                  </View>

                  <View style={styles.lessonContent}>
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <Text style={styles.lessonDesc}>{lesson.description}</Text>

                    <View style={styles.lessonMeta}>
                      <View style={styles.metaItem}>
                        <MaterialIcons name="schedule" size={14} color={Colors.textMuted} />
                        <Text style={styles.metaText}>3 min</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <MaterialIcons name="star" size={14} color={Colors.accent} />
                        <Text style={styles.metaText}>{lesson.xpReward} XP</Text>
                      </View>
                      {lesson.difficulty && (
                        <View style={styles.difficultyBadge}>
                          <Text style={styles.difficultyText}>{lesson.difficulty}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.lessonStatus}>
                    {isCompleted ? (
                      <>
                        <MaterialIcons name="check-circle" size={24} color={Colors.success} />
                        {score !== null && (
                          <Text style={styles.scoreText}>{score.toFixed(1)}</Text>
                        )}
                      </>
                    ) : (
                      <MaterialIcons name="chevron-right" size={24} color={Colors.textMuted} />
                    )}
                  </View>
                </Pressable>
              );
            })
          )}

          {!isLoading && lessons.length === 0 && (
            <View style={styles.emptyState}>
              <MaterialIcons name="info-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No lessons available yet</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
  },
  skillHeader: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  skillTitle: {
    fontSize: Typography.h2,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginTop: Spacing.md,
    includeFontPadding: false,
  },
  skillDesc: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    textAlign: 'center',
    marginTop: Spacing.sm,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
    includeFontPadding: false,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  loadingText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  lessonCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  lessonNumber: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lessonContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  lessonTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  lessonDesc: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
    includeFontPadding: false,
  },
  difficultyBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  difficultyText: {
    fontSize: Typography.caption,
    color: Colors.textSubtle,
    textTransform: 'capitalize',
    includeFontPadding: false,
  },
  lessonStatus: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  scoreText: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.success,
    includeFontPadding: false,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  emptyText: {
    fontSize: Typography.body,
    color: Colors.textMuted,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
