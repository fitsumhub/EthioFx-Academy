export const Colors = {
  // Backgrounds
  background: '#0F172A',
  card: '#1E293B',
  cardAlt: '#162032',
  surface: '#243447',

  // Primary
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#3B82F6',

  // Accent / Gold
  accent: '#F59E0B',
  accentDark: '#D97706',
  accentLight: '#FCD34D',

  // Semantic
  success: '#10B981',
  successDark: '#059669',
  warning: '#F59E0B',
  destructive: '#EF4444',
  destructiveDark: '#DC2626',

  // Text
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: '#0F172A',

  // Border
  border: '#1E293B',
  borderAlt: '#334155',

  // Gradients (for LinearGradient)
  gradientHero: ['#0F172A', '#1e2d4a', '#0F172A'] as const,
  gradientPrimary: ['#2563EB', '#1D4ED8'] as const,
  gradientAccent: ['#F59E0B', '#D97706'] as const,
  gradientSuccess: ['#10B981', '#059669'] as const,
  gradientCard: ['#1E293B', '#162032'] as const,

  // Module colors
  moduleColors: ['#2563EB', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'],
} as const;
