import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../lib/colors';

interface GradientHeroProps {
  children: React.ReactNode;
  style?: ViewStyle;
  minHeight?: number;
}

export function GradientHero({ children, style, minHeight = 180 }: GradientHeroProps) {
  return (
    <LinearGradient
      colors={['#0F172A', '#1a2744', '#0F172A']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ minHeight, padding: 20, paddingTop: 56 }, style]}
    >
      {/* Decorative orbs */}
      <View
        style={{
          position: 'absolute',
          top: 20,
          right: -30,
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: Colors.primary,
          opacity: 0.12,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 10,
          left: -20,
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: Colors.accent,
          opacity: 0.1,
        }}
      />
      {children}
    </LinearGradient>
  );
}

interface StatTileProps {
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
}

export function StatTile({ label, value, icon, color = Colors.primary }: StatTileProps) {
  return (
    <View
      style={{
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        flex: 1,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      {icon && <Text style={{ fontSize: 18, marginBottom: 4 }}>{icon}</Text>}
      <Text style={{ color: Colors.textPrimary, fontSize: 20, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: Colors.textSecondary, fontSize: 11, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}
