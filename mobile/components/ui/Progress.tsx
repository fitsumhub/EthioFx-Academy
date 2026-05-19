import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Colors } from '../../lib/colors';

interface ProgressProps {
  value: number; // 0-100
  variant?: 'primary' | 'accent' | 'success';
  height?: number;
  style?: ViewStyle;
}

const variantColors: Record<string, string> = {
  primary: Colors.primary,
  accent: Colors.accent,
  success: Colors.success,
};

export function Progress({ value, variant = 'primary', height = 6, style }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <View
      style={[
        {
          backgroundColor: Colors.surface,
          borderRadius: height,
          height,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        style={{
          backgroundColor: variantColors[variant],
          width: `${clamped}%`,
          height,
          borderRadius: height,
        }}
      />
    </View>
  );
}
