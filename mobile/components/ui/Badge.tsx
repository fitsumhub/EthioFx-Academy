import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { Colors } from '../../lib/colors';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'accent' | 'success' | 'destructive' | 'muted' | 'warning';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantStyles: Record<string, { bg: string; text: string }> = {
  primary: { bg: 'rgba(37,99,235,0.2)', text: Colors.primaryLight },
  accent: { bg: 'rgba(245,158,11,0.2)', text: Colors.accentLight },
  success: { bg: 'rgba(16,185,129,0.2)', text: Colors.success },
  destructive: { bg: 'rgba(239,68,68,0.2)', text: Colors.destructive },
  muted: { bg: Colors.surface, text: Colors.textSecondary },
  warning: { bg: 'rgba(245,158,11,0.15)', text: Colors.warning },
};

export function Badge({ label, variant = 'muted', size = 'md', style }: BadgeProps) {
  const { bg, text } = variantStyles[variant];
  const fontSize = size === 'sm' ? 10 : 12;
  const paddingH = size === 'sm' ? 6 : 10;
  const paddingV = size === 'sm' ? 2 : 4;

  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: 100,
          paddingHorizontal: paddingH,
          paddingVertical: paddingV,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text style={{ color: text, fontSize, fontWeight: '700', letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}
