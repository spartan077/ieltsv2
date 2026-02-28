// Design System: Colors, Typography, Spacing

export const Colors = {
  // Base
  background: '#0F0F14',
  surface: '#1A1A24',
  surfaceLight: '#252533',
  
  // Brand
  primary: '#6366F1', // Indigo
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  
  // Accent
  accent: '#F59E0B', // Amber for XP/Streaks
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  
  // Text
  text: '#FFFFFF',
  textSubtle: '#9CA3AF',
  textMuted: '#6B7280',
  
  // Skill Colors (for 4 modules)
  listening: '#8B5CF6', // Purple
  reading: '#3B82F6', // Blue
  writing: '#EC4899', // Pink
  speaking: '#10B981', // Green
  
  // UI
  border: '#2D2D3D',
  divider: '#1F1F2E',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const Typography = {
  // Sizes
  h1: 28,
  h2: 24,
  h3: 20,
  h4: 18,
  body: 16,
  bodySmall: 14,
  caption: 12,
  
  // Weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Layout = {
  maxWidth: 960,
  cardHeight: 120,
  buttonHeight: 56,
  inputHeight: 48,
};
