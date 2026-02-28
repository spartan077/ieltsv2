import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { StorageService } from '../services/storage';
import { Colors, Spacing } from '../constants/theme';
import { Screen } from '../components';

export default function Index() {
  const router = useRouter();
  
  useEffect(() => {
    checkOnboarding();
  }, []);
  
  const checkOnboarding = async () => {
    try {
      const isComplete = await StorageService.isOnboardingComplete();
      const user = await StorageService.getUser();
      
      // Wait a moment for splash effect
      setTimeout(() => {
        if (isComplete && user) {
          router.replace('/home');
        } else {
          router.replace('/onboarding');
        }
      }, 1000);
    } catch (error) {
      console.error('Init error:', error);
      router.replace('/onboarding');
    }
  };
  
  return (
    <Screen edges={[]}>
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
});
