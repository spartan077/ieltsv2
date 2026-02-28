import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';

interface AudioRecorderProps {
  onRecordingComplete: (audioUri: string) => void;
  maxDuration?: number; // in seconds
  disabled?: boolean;
}

export function AudioRecorder({
  onRecordingComplete,
  maxDuration = 60,
  disabled = false,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const levelIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Request audio permissions on mount
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        setHasPermission(status === 'granted');
      } catch (error) {
        console.error('Error requesting audio permissions:', error);
        setHasPermission(false);
      }
    })();

    return () => {
      // Cleanup on unmount
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (levelIntervalRef.current) {
        clearInterval(levelIntervalRef.current);
      }
      stopRecording();
    };
  }, []);

  // Simulate audio levels for visualization
  useEffect(() => {
    if (isRecording) {
      levelIntervalRef.current = setInterval(() => {
        setAudioLevels(prev => {
          const newLevels = [...prev, Math.random() * 100];
          return newLevels.slice(-20); // Keep last 20 levels
        });
      }, 100);
    } else {
      if (levelIntervalRef.current) {
        clearInterval(levelIntervalRef.current);
        levelIntervalRef.current = null;
      }
      setAudioLevels([]);
    }

    return () => {
      if (levelIntervalRef.current) {
        clearInterval(levelIntervalRef.current);
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    if (!hasPermission || disabled) return;

    try {
      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create new recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingDuration(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = async () => {
    if (!recordingRef.current) return;

    try {
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();

      if (uri) {
        onRecordingComplete(uri);
      }

      recordingRef.current = null;
    } catch (error) {
      console.error('Error stopping recording:', error);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (recordingDuration / maxDuration) * 100;

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.statusText}>Requesting microphone permissions...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <MaterialIcons name="mic-off" size={32} color={Colors.error} />
        <Text style={styles.statusText}>
          Microphone permission is required for speaking exercises.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Timer Display */}
      <View style={styles.timerContainer}>
        <Text style={[
          styles.timerText,
          recordingDuration >= maxDuration * 0.8 && styles.timerWarning,
          recordingDuration >= maxDuration && styles.timerCritical,
        ]}>
          {formatTime(recordingDuration)} / {formatTime(maxDuration)}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progress}%` },
              progress >= 80 && styles.progressBarWarning,
              progress >= 100 && styles.progressBarCritical,
            ]}
          />
        </View>
      </View>

      {/* Audio Level Visualization */}
      {isRecording && audioLevels.length > 0 && (
        <View style={styles.waveformContainer}>
          {audioLevels.map((level, index) => (
            <View
              key={index}
              style={[
                styles.waveformBar,
                { height: Math.max(4, (level / 100) * 40) },
              ]}
            />
          ))}
        </View>
      )}

      {/* Recording Button */}
      <Pressable
        onPress={handleToggleRecording}
        disabled={disabled || !hasPermission}
        style={({ pressed }) => [
          styles.recordButton,
          isRecording && styles.recordButtonActive,
          (disabled || !hasPermission) && styles.recordButtonDisabled,
          pressed && styles.recordButtonPressed,
        ]}
      >
        <MaterialIcons
          name={isRecording ? 'stop' : 'mic'}
          size={32}
          color={Colors.text}
        />
      </Pressable>

      {/* Status Text */}
      <Text style={styles.statusText}>
        {isRecording ? 'Tap to stop recording' : 'Tap to start recording'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  timerContainer: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: Typography.h2,
    fontWeight: Typography.bold,
    color: Colors.text,
    includeFontPadding: false,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  timerWarning: {
    color: Colors.warning,
  },
  timerCritical: {
    color: Colors.error,
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.speaking,
    borderRadius: BorderRadius.full,
  },
  progressBarWarning: {
    backgroundColor: Colors.warning,
  },
  progressBarCritical: {
    backgroundColor: Colors.error,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    gap: 2,
  },
  waveformBar: {
    width: 3,
    backgroundColor: Colors.speaking,
    borderRadius: 2,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.speaking,
  },
  recordButtonActive: {
    backgroundColor: Colors.speaking,
  },
  recordButtonDisabled: {
    opacity: 0.5,
    borderColor: Colors.textMuted,
  },
  recordButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  statusText: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  statusText: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default AudioRecorder;
