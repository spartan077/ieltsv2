import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Header, StatCard } from '../components';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { useUser } from '../hooks/useUser';
import { useProgress } from '../hooks/useProgress';
import { StorageService } from '../services/storage';

export default function Profile() {
  const router = useRouter();
  const { user } = useUser();
  const { getCompletedLessons, getAverageScore } = useProgress();
  
  const handleResetProgress = async () => {
    await StorageService.clearAll();
    router.replace('/onboarding');
  };
  
  return (
    <Screen edges={['top']}>
      <Header title="Profile" showBack />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* User Info */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <MaterialIcons name="account-circle" size={80} color={Colors.primary} />
          </View>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.trackBadge}>
            <Text style={styles.trackText}>
              {user?.track === 'academic' ? 'Academic Track' : 'General Training'}
            </Text>
          </View>
        </View>
        
        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="local-fire-department"
            label="Current Streak"
            value={user?.currentStreak || 0}
            color={Colors.accent}
          />
          <StatCard
            icon="emoji-events"
            label="Longest Streak"
            value={user?.longestStreak || 0}
            color={Colors.accent}
          />
        </View>
        
        <View style={styles.statsGrid}>
          <StatCard
            icon="star"
            label="Total XP"
            value={user?.totalXP || 0}
            color={Colors.primary}
          />
          <StatCard
            icon="check-circle"
            label="Lessons Done"
            value={getCompletedLessons()}
            color={Colors.success}
          />
        </View>
        
        <View style={styles.statsGrid}>
          <StatCard
            icon="trending-up"
            label="Avg Score"
            value={getAverageScore().toFixed(1)}
            color={Colors.primary}
          />
          <StatCard
            icon="calendar-today"
            label="Days Active"
            value={Math.ceil((Date.now() - new Date(user?.createdAt || Date.now()).getTime()) / (1000 * 60 * 60 * 24))}
            color={Colors.success}
          />
        </View>
        
        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <Pressable
            onPress={handleResetProgress}
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
            ]}
          >
            <MaterialIcons name="refresh" size={24} color={Colors.error} />
            <Text style={[styles.actionText, { color: Colors.error }]}>
              Reset Progress & Start Over
            </Text>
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    marginBottom: Spacing.md,
  },
  email: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  trackBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  trackText: {
    fontSize: Typography.bodySmall,
    fontWeight: Typography.medium,
    color: Colors.primary,
    includeFontPadding: false,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
    includeFontPadding: false,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  actionText: {
    fontSize: Typography.body,
    fontWeight: Typography.medium,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
