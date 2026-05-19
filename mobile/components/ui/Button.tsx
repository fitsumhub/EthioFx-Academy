import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../lib/colors';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
}: ButtonProps) {
  const heights = { sm: 36, md: 48, lg: 56 };
  const fontSizes = { sm: 13, md: 15, lg: 16 };
  const paddings = { sm: 12, md: 20, lg: 24 };

  const isDisabled = disabled || loading;

  const baseStyle: ViewStyle = {
    height: heights[size],
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: paddings[size],
    opacity: isDisabled ? 0.6 : 1,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    gap: 8,
  };

  const textColor = variant === 'outline' || variant === 'ghost' ? Colors.textPrimary : '#fff';
  const textFontSize = fontSizes[size];

  if (variant === 'primary') {
    return (
      <TouchableOpacity onPress={onPress} disabled={isDisabled} activeOpacity={0.8}>
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[baseStyle, style]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {icon}
              <Text style={[{ color: '#fff', fontSize: textFontSize, fontWeight: '700', letterSpacing: 0.3 }, textStyle]}>
                {title}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'accent') {
    return (
      <TouchableOpacity onPress={onPress} disabled={isDisabled} activeOpacity={0.8}>
        <LinearGradient
          colors={Colors.gradientAccent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[baseStyle, style]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {icon}
              <Text style={[{ color: Colors.textInverse, fontSize: textFontSize, fontWeight: '700' }, textStyle]}>
                {title}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'outline') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[baseStyle, { borderWidth: 1.5, borderColor: Colors.borderAlt, backgroundColor: 'transparent' }, style]}
      >
        {loading ? <ActivityIndicator color={Colors.textPrimary} size="small" /> : (
          <>
            {icon}
            <Text style={[{ color: textColor, fontSize: textFontSize, fontWeight: '600' }, textStyle]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[baseStyle, { backgroundColor: 'transparent' }, style]}
      >
        {loading ? <ActivityIndicator color={Colors.textPrimary} size="small" /> : (
          <>
            {icon}
            <Text style={[{ color: textColor, fontSize: textFontSize, fontWeight: '600' }, textStyle]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'destructive') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[baseStyle, { backgroundColor: Colors.destructive }, style]}
      >
        {loading ? <ActivityIndicator color="#fff" size="small" /> : (
          <>
            {icon}
            <Text style={[{ color: '#fff', fontSize: textFontSize, fontWeight: '700' }, textStyle]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    );
  }

  return null;
}
