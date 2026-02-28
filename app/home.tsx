import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, SkillCard, StatCard } from '../components';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { SkillModules } from '../constants/config';
import { useUser } from '../hooks/useUser';
import { useProgress } from '../hooks/useProgress';
import { SkillType } from '../types';

export default function Home() {
  const router = useRouter();
  const { user, updateUserStreak } = useUser();
  const { getCompletedLessons, getAverageScore } = useProgress();
  
  useEffect(() => {
    if (user) {
      updateUserStreak();
    }
  }, []);
  
  const handleSkillPress = (skillType: SkillType) => {
    router.push(`/skill/${skillType}`);
  };
  
  const handleMockTestPress = () => {
    // Navigate to mock test selection
    router.push('/mock-tests');
  };
  
  return (
    <Screen edges={['top']}>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, Student!</Text>
            <Text style={styles.track}>
              {user?.track === 'academic' ? 'Academic Track' : 'General Training'}
            </Text>
          </View>
          <Pressable 
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}
          >
            <MaterialIcons name="account-circle" size={40} color={Colors.primary} />
          </Pressable>
        </View>
        
        {/* Stats */}
        <View style={styles.statsContainer}>
          <StatCard
            icon="local-fire-department"
            label="Day Streak"
            value={user?.currentStreak || 0}
            color={Colors.accent}
          />
          <StatCard
            icon="star"
            label="Total XP"
            value={user?.totalXP || 0}
            color={Colors.primary}
          />
          <StatCard
            icon="check-circle"
            label="Completed"
            value={getCompletedLessons()}
            color={Colors.success}
          />
        </View>
        
        {/* Daily Goal Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Goal</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <MaterialIcons name="emoji-events" size={24} color={Colors.accent} />
              <Text style={styles.goalText}>Complete 5 lessons today</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '40%' }]} />
            </View>
            <Text style={styles.progressText}>2 of 5 lessons completed</Text>
          </View>
        </View>
        
        {/* Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Practice Skills</Text>
          
          <SkillCard
            skill="listening"
            title="Listening"
            subtitle="Audio comprehension practice"
            color={SkillModules.listening.color}
            icon={SkillModules.listening.icon}
            onPress={() => handleSkillPress('listening')}
            progress={25}
          />
          
          <SkillCard
            skill="reading"
            title="Reading"
            subtitle="Text analysis and comprehension"
            color={SkillModules.reading.color}
            icon={SkillModules.reading.icon}
            onPress={() => handleSkillPress('reading')}
            progress={40}
          />
          
          <SkillCard
            skill="writing"
            title="Writing"
            subtitle="Task 1 & Task 2 practice"
            color={SkillModules.writing.color}
            icon={SkillModules.writing.icon}
            onPress={() => handleSkillPress('writing')}
            progress={15}
          />
          
          <SkillCard
            skill="speaking"
            title="Speaking"
            subtitle="Part 1, 2, 3 simulation"
            color={SkillModules.speaking.color}
            icon={SkillModules.speaking.icon}
            onPress={() => handleSkillPress('speaking')}
            progress={30}
          />
        </View>
        
        {/* Mock Tests */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Full Mock Tests</Text>
          
          <Pressable
            onPress={handleMockTestPress}
            style={({ pressed }) => [
              styles.mockTestCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.mockTestHeader}>
              <MaterialIcons name="assignment" size={32} color={Colors.primary} />
              <View style={styles.mockTestContent}>
                <Text style={styles.mockTestTitle}>Complete IELTS Mock Test</Text>
                <Text style={styles.mockTestDesc}>
                  2.45 hours • All four skills • Real exam simulation
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors.textMuted} />
            </View>
          </Pressable>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.h2,
    fontWeight: Typography.bold,
    color: Colors.text,
    includeFontPadding: false,
  },
  track: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    marginTop: Spacing.xs,
    includeFontPadding: false,
  },
  profileButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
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
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  goalText: {
    fontSize: Typography.body,
    fontWeight: Typography.medium,
    color: Colors.text,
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
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.full,
  },
  progressText: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  mockTestCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.primary + '40',
  },
  mockTestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  mockTestContent: {
    flex: 1,
  },
  mockTestTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.xs,
    includeFontPadding: false,
  },
  mockTestDesc: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
