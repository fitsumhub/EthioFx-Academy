import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Colors } from '../../lib/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'glass';
  padding?: number;
}

export function Card({ children, style, variant = 'default', padding = 16 }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: variant === 'glass' ? 'rgba(30, 41, 59, 0.7)' : Colors.card,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: Colors.border,
          padding,
          ...(variant === 'glass' && {
            backdropFilter: 'blur(10px)',
            borderColor: 'rgba(255,255,255,0.08)',
          }),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
