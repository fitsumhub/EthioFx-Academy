import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";

import { useColors } from "@/hooks/useColors";

import type { ReactNode } from "react";
import type {
  StyleProp,
  TextStyle,
  ViewStyle} from "react-native";

export function Card({
  children,
  style,
  padding = 16,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
  onPress?: () => void;
}) {
  const colors = useColors();
  const inner = (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: 18,
          padding,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: "#0F172A",
          shadowOpacity: 0.04,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
  if (onPress) {
    return (
      <Pressable
        onPress={() => {
          if (Platform.OS !== "web") Haptics.selectionAsync();
          onPress();
        }}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        {inner}
      </Pressable>
    );
  }
  return inner;
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  variant = "primary",
  loading,
  disabled,
  style,
  small,
}: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: "primary" | "accent" | "outline" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const colors = useColors();

  const config: Record<
    string,
    { bg: string; fg: string; border?: string; gradient?: [string, string] }
  > = {
    primary: { bg: colors.primary, fg: "#fff", gradient: [colors.primary, colors.primaryLight] },
    accent: { bg: colors.accent, fg: "#073B36" },
    outline: { bg: "transparent", fg: colors.primary, border: colors.primary },
    ghost: { bg: "transparent", fg: colors.primary },
    danger: { bg: colors.danger, fg: "#fff" },
  };
  const c = config[variant];

  const inner = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
      {loading ? (
        <ActivityIndicator color={c.fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={c.fg} /> : null}
          <Text
            style={{
              color: c.fg,
              fontFamily: "Inter_600SemiBold",
              fontSize: small ? 14 : 16,
              letterSpacing: 0.2,
            }}
          >
            {label}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={() => {
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        {
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          borderRadius: 14,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {variant === "primary" && c.gradient ? (
        <LinearGradient
          colors={c.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingVertical: small ? 10 : 14,
            paddingHorizontal: small ? 16 : 20,
            borderRadius: 14,
          }}
        >
          {inner}
        </LinearGradient>
      ) : (
        <View
          style={{
            paddingVertical: small ? 10 : 14,
            paddingHorizontal: small ? 16 : 20,
            borderRadius: 14,
            backgroundColor: c.bg,
            borderWidth: c.border ? 1.5 : 0,
            borderColor: c.border,
          }}
        >
          {inner}
        </View>
      )}
    </Pressable>
  );
}

export function ProgressBar({
  progress,
  height = 8,
  color,
  trackColor,
}: {
  progress: number;
  height?: number;
  color?: string;
  trackColor?: string;
}) {
  const colors = useColors();
  const pct = Math.max(0, Math.min(1, progress));
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: trackColor ?? colors.muted,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${pct * 100}%`,
          height: "100%",
          backgroundColor: color ?? colors.primary,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
}

export function Pill({
  label,
  icon,
  color,
  background,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
  background?: string;
}) {
  const colors = useColors();
  const fg = color ?? colors.primary;
  const bg = background ?? colors.secondary;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
      }}
    >
      {icon ? <Ionicons name={icon} size={12} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 11, fontFamily: "Inter_600SemiBold" }}>{label}</Text>
    </View>
  );
}

export function SectionHeading({
  title,
  action,
  onAction,
  style,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  style?: StyleProp<TextStyle>;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <Text
        style={[
          {
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            color: colors.foreground,
            letterSpacing: -0.3,
          },
          style,
        ]}
      >
        {title}
      </Text>
      {action ? (
        <Pressable onPress={onAction}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
            {action}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function StatTile({
  icon,
  label,
  value,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  color?: string;
}) {
  const colors = useColors();
  const c = color ?? colors.primary;
  return (
    <Card padding={14} style={{ flex: 1 }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: c + "1A",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 10,
        }}
      >
        <Ionicons name={icon} size={18} color={c} />
      </View>
      <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_500Medium" }}>
        {label}
      </Text>
      <Text
        style={{
          color: colors.foreground,
          fontSize: 20,
          fontFamily: "Inter_700Bold",
          marginTop: 2,
        }}
      >
        {value}
      </Text>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const colors = useColors();
  return (
    <View style={{ alignItems: "center", padding: 32 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          backgroundColor: colors.secondary,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          fontSize: 18,
          color: colors.foreground,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontFamily: "Inter_400Regular",
          fontSize: 14,
          color: colors.mutedForeground,
          textAlign: "center",
          marginTop: 6,
          lineHeight: 20,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 16 }}>
          <PrimaryButton label={actionLabel} onPress={onAction} small />
        </View>
      ) : null}
    </View>
  );
}

export function PremiumLockBadge({ small }: { small?: boolean }) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: colors.gold + "26",
        borderRadius: 999,
        paddingHorizontal: 8,
        paddingVertical: small ? 2 : 4,
      }}
    >
      <Ionicons name="star" size={small ? 10 : 12} color={colors.gold} />
      <Text
        style={{
          color: "#A56500",
          fontFamily: "Inter_600SemiBold",
          fontSize: small ? 10 : 11,
          letterSpacing: 0.3,
        }}
      >
        PREMIUM
      </Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
});
