import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Audio } from 'expo-audio';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';

interface AudioPlayerProps {
  audioUri: string | null;
  title?: string;
  autoPlay?: boolean;
  onPlaybackComplete?: () => void;
  style?: any;
}

export function AudioPlayer({
  audioUri,
  title = 'Audio',
  autoPlay = false,
  onPlaybackComplete,
  style,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const soundRef = useRef<Audio.AudioPlayer | null>(null);
  const statusUpdateInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (audioUri && autoPlay) {
      loadAndPlaySound();
    }
  }, [audioUri, autoPlay]);

  const cleanup = async () => {
    if (statusUpdateInterval.current) {
      clearInterval(statusUpdateInterval.current);
    }
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync();
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  };

  const loadSound = async (): Promise<Audio.AudioPlayer | null> => {
    if (!audioUri) return null;

    try {
      setIsLoading(true);

      // Unload previous sound
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      // Create new audio player
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: false, progressUpdateIntervalMillis: 100 },
        onPlaybackStatusUpdate
      );

      soundRef.current = newSound;

      // Get status
      const status = await newSound.getStatusAsync();

      if (status.isLoaded) {
        setDuration(status.durationMillis || 0);
        setPosition(status.positionMillis || 0);
      }

      setIsLoading(false);
      return newSound;
    } catch (error) {
      console.error('Error loading sound:', error);
      setIsLoading(false);
      return null;
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis || 0);

      if (status.didJustFinish && onPlaybackComplete) {
        setIsPlaying(false);
        setPosition(0);
        onPlaybackComplete();
      }
    }
  };

  const loadAndPlaySound = async () => {
    const soundObj = await loadSound();
    if (soundObj) {
      try {
        await soundObj.playAsync();
        setIsPlaying(true);
      } catch (error) {
        console.error('Error playing sound:', error);
      }
    }
  };

  const handleTogglePlayback = async () => {
    if (!audioUri) return;

    if (isPlaying) {
      if (soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
      }
    } else {
      if (soundRef.current) {
        await soundRef.current.playAsync();
        setIsPlaying(true);
      } else {
        await loadAndPlaySound();
      }
    }
  };

  const handleStop = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.setPositionAsync(0);
      setIsPlaying(false);
      setPosition(0);
    }
  };

  const formatTime = (millis: number): string => {
    const totalSeconds = Math.floor(millis / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  if (!audioUri) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      {title && (
        <Text style={styles.title}>{title}</Text>
      )}

      <View style={styles.progressContainer}>
        <Text style={styles.timeText}>{formatTime(position)}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={handleStop}
          style={({ pressed }) => [
            styles.controlButton,
            pressed && styles.controlButtonPressed,
          ]}
          disabled={isLoading}
        >
          <MaterialIcons
            name="stop"
            size={24}
            color={Colors.text}
          />
        </Pressable>

        <Pressable
          onPress={handleTogglePlayback}
          style={({ pressed }) => [
            styles.playButton,
            isLoading && styles.playButtonDisabled,
            pressed && styles.playButtonPressed,
          ]}
          disabled={isLoading}
        >
          {isLoading ? (
            <MaterialIcons name="hourglass-empty" size={32} color={Colors.text} />
          ) : (
            <MaterialIcons
              name={isPlaying ? 'pause' : 'play-arrow'}
              size={32}
              color={Colors.text}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  title: {
    fontSize: Typography.bodySmall,
    fontWeight: Typography.medium,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  timeText: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    minWidth: 40,
    textAlign: 'center',
    includeFontPadding: false,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonPressed: {
    opacity: 0.7,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonDisabled: {
    opacity: 0.5,
  },
  playButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
});

export default AudioPlayer;
