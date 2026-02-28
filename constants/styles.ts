import { StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from './theme';

export const CommonStyles = StyleSheet.create({
  // Containers
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  
  // Cards
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  
  // Text
  h1: {
    fontSize: Typography.h1,
    fontWeight: Typography.bold,
    color: Colors.text,
    includeFontPadding: false,
  },
  
  h2: {
    fontSize: Typography.h2,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  
  h3: {
    fontSize: Typography.h3,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  
  body: {
    fontSize: Typography.body,
    fontWeight: Typography.regular,
    color: Colors.text,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
  
  bodySubtle: {
    fontSize: Typography.body,
    fontWeight: Typography.regular,
    color: Colors.textSubtle,
    lineHeight: Typography.body * 1.5,
    includeFontPadding: false,
  },
  
  caption: {
    fontSize: Typography.caption,
    fontWeight: Typography.regular,
    color: Colors.textMuted,
    includeFontPadding: false,
  },
  
  // Buttons
  button: {
    height: 56,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  
  buttonPrimary: {
    backgroundColor: Colors.primary,
  },
  
  buttonText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  
  // Inputs
  input: {
    height: 48,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: Typography.body,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  
  // Layout
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
