import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Header } from '../components';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

export default function MockTests() {
  const router = useRouter();
  
  const handleStartMockTest = () => {
    // Navigate to the full mock test flow
    router.push('/mock-test/1');
  };
  
  return (
    <Screen edges={['top']}>
      <Header title="Mock Tests" showBack />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoCard}>
          <MaterialIcons name="info-outline" size={32} color={Colors.primary} />
          <Text style={styles.infoTitle}>Full IELTS Simulation</Text>
          <Text style={styles.infoText}>
            Complete a full-length IELTS exam with strict timing and real conditions.
          </Text>
        </View>
        
        <View style={styles.moduleCard}>
          <View style={styles.moduleHeader}>
            <MaterialIcons name="headset" size={24} color={Colors.listening} />
            <Text style={styles.moduleTitle}>Listening</Text>
            <Text style={styles.moduleTime}>30 min</Text>
          </View>
        </View>
        
        <View style={styles.moduleCard}>
          <View style={styles.moduleHeader}>
            <MaterialIcons name="menu-book" size={24} color={Colors.reading} />
            <Text style={styles.moduleTitle}>Reading</Text>
            <Text style={styles.moduleTime}>60 min</Text>
          </View>
        </View>
        
        <View style={styles.moduleCard}>
          <View style={styles.moduleHeader}>
            <MaterialIcons name="edit" size={24} color={Colors.writing} />
            <Text style={styles.moduleTitle}>Writing</Text>
            <Text style={styles.moduleTime}>60 min</Text>
          </View>
        </View>
        
        <View style={styles.moduleCard}>
          <View style={styles.moduleHeader}>
            <MaterialIcons name="mic" size={24} color={Colors.speaking} />
            <Text style={styles.moduleTitle}>Speaking</Text>
            <Text style={styles.moduleTime}>11-14 min</Text>
          </View>
        </View>
        
        <Pressable
          onPress={handleStartMockTest}
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.startButtonText}>Start Mock Test</Text>
          <MaterialIcons name="play-arrow" size={24} color={Colors.text} />
        </Pressable>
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
  infoCard: {
    backgroundColor: Colors.primary + '20',
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  infoTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginTop: Spacing.sm,
    includeFontPadding: false,
  },
  infoText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    textAlign: 'center',
    marginTop: Spacing.sm,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
  moduleCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  moduleTitle: {
    flex: 1,
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  moduleTime: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  startButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
  },
  startButtonText: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
