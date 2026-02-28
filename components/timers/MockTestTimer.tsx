import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';

interface MockTestTimerProps {
  duration: number; // in seconds
  isRunning: boolean;
  onComplete?: () => void;
  style?: any;
}

export function MockTestTimer({
  duration,
  isRunning,
  onComplete,
  style,
}: MockTestTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isWarning, setIsWarning] = useState(false);
  const [isCritical, setIsCritical] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Update ref when callback changes
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;

          // Update warning states
          if (newTime <= 60) {
            setIsCritical(true);
          } else if (newTime <= 300) {
            setIsWarning(true);
          }

          // Trigger completion when time runs out
          if (newTime <= 0) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            if (onCompleteRef.current) {
              onCompleteRef.current();
            }
            return 0;
          }

          return newTime;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration - timeLeft) / duration) * 100;

  return (
    <View style={[styles.container, style]}>
      <View style={[
        styles.timerBox,
        isWarning && styles.timerWarning,
        isCritical && styles.timerCritical,
      ]}>
        <MaterialIcons
          name={isCritical ? 'warning' : 'schedule'}
          size={20}
          color={isCritical ? Colors.error : isWarning ? Colors.warning : Colors.text}
        />
        <Text style={[
          styles.timerText,
          isWarning && styles.timerTextWarning,
          isCritical && styles.timerTextCritical,
        ]}>
          {formatTime(timeLeft)}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progress}%` },
              isWarning && styles.progressBarWarning,
              isCritical && styles.progressBarCritical,
            ]}
          />
        </View>
      </View>

      {isCritical && timeLeft > 0 && (
        <Text style={styles.warningText}>Time is running out!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceLight,
  },
  timerWarning: {
    backgroundColor: Colors.warning + '20',
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  timerCritical: {
    backgroundColor: Colors.error + '20',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  timerText: {
    fontSize: Typography.h2,
    fontWeight: Typography.bold,
    color: Colors.text,
    includeFontPadding: false,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  timerTextWarning: {
    color: Colors.warning,
  },
  timerTextCritical: {
    color: Colors.error,
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  progressBarWarning: {
    backgroundColor: Colors.warning,
  },
  progressBarCritical: {
    backgroundColor: Colors.error,
  },
  warningText: {
    fontSize: Typography.bodySmall,
    color: Colors.error,
    fontWeight: Typography.semibold,
    includeFontPadding: false,
  },
});

export default MockTestTimer;
