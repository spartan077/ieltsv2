import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen, Button } from '../components';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { StorageService } from '../services/storage';
import { IELTSTrack } from '../types';

const { width } = Dimensions.get('window');

const slides = [
  {
    image: require('../assets/images/onboarding-1.png'),
    title: 'Master IELTS',
    description: 'Break down the 2.45-hour exam into 3-minute daily lessons',
  },
  {
    image: require('../assets/images/onboarding-2.png'),
    title: 'Build Your Streak',
    description: 'Stay motivated with daily goals, XP points, and unlimited practice',
  },
  {
    image: require('../assets/images/onboarding-3.png'),
    title: 'All Four Skills',
    description: 'Practice Listening, Reading, Writing, and Speaking anytime',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState<IELTSTrack | null>(null);
  
  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / width);
    setCurrentIndex(index);
  };
  
  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollRef.current?.scrollTo({ x: width * (currentIndex + 1), animated: true });
    }
  };
  
  const handleGetStarted = async () => {
    if (!selectedTrack) return;
    
    // Create default user
    const user = {
      id: `user-${Date.now()}`,
      email: 'student@ielts.com',
      track: selectedTrack,
      currentStreak: 0,
      longestStreak: 0,
      totalXP: 0,
      createdAt: new Date().toISOString(),
      lastActiveDate: new Date().toISOString().split('T')[0],
    };
    
    await StorageService.saveUser(user);
    await StorageService.setOnboardingComplete();
    
    router.replace('/home');
  };
  
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.container}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.carousel}
        >
          {slides.map((slide, index) => (
            <View key={index} style={styles.slide}>
              <Image
                source={slide.image}
                style={styles.image}
                contentFit="contain"
                transition={200}
              />
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          ))}
        </ScrollView>
        
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>
        
        {currentIndex === slides.length - 1 ? (
          <View style={styles.footer}>
            <Text style={styles.trackTitle}>Choose Your Track</Text>
            
            <Pressable
              onPress={() => setSelectedTrack('academic')}
              style={({ pressed }) => [
                styles.trackCard,
                selectedTrack === 'academic' && styles.trackCardActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.trackHeader}>
                <MaterialIcons 
                  name="school" 
                  size={32} 
                  color={selectedTrack === 'academic' ? Colors.primary : Colors.textSubtle} 
                />
                <View style={styles.trackContent}>
                  <Text style={[
                    styles.trackName,
                    selectedTrack === 'academic' && styles.trackNameActive,
                  ]}>
                    Academic
                  </Text>
                  <Text style={styles.trackDesc}>University & professional registration</Text>
                </View>
                {selectedTrack === 'academic' && (
                  <MaterialIcons name="check-circle" size={24} color={Colors.primary} />
                )}
              </View>
            </Pressable>
            
            <Pressable
              onPress={() => setSelectedTrack('general')}
              style={({ pressed }) => [
                styles.trackCard,
                selectedTrack === 'general' && styles.trackCardActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.trackHeader}>
                <MaterialIcons 
                  name="work" 
                  size={32} 
                  color={selectedTrack === 'general' ? Colors.primary : Colors.textSubtle} 
                />
                <View style={styles.trackContent}>
                  <Text style={[
                    styles.trackName,
                    selectedTrack === 'general' && styles.trackNameActive,
                  ]}>
                    General Training
                  </Text>
                  <Text style={styles.trackDesc}>Work experience & immigration</Text>
                </View>
                {selectedTrack === 'general' && (
                  <MaterialIcons name="check-circle" size={24} color={Colors.primary} />
                )}
              </View>
            </Pressable>
            
            <Button
              title="Get Started"
              onPress={handleGetStarted}
              disabled={!selectedTrack}
            />
          </View>
        ) : (
          <View style={styles.footer}>
            <Button
              title="Next"
              onPress={handleNext}
              icon={<MaterialIcons name="arrow-forward" size={20} color={Colors.text} />}
            />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carousel: {
    flex: 1,
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  image: {
    width: width * 0.8,
    height: width * 1.2,
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.h1,
    fontWeight: Typography.bold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
    includeFontPadding: false,
  },
  description: {
    fontSize: Typography.body,
    color: Colors.textSubtle,
    textAlign: 'center',
    lineHeight: Typography.body * 1.6,
    includeFontPadding: false,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surfaceLight,
  },
  activeDot: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  footer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  trackTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    includeFontPadding: false,
  },
  trackCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  trackCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  trackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  trackContent: {
    flex: 1,
  },
  trackName: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    marginBottom: Spacing.xs,
    includeFontPadding: false,
  },
  trackNameActive: {
    color: Colors.primary,
  },
  trackDesc: {
    fontSize: Typography.bodySmall,
    color: Colors.textSubtle,
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.8,
  },
});
