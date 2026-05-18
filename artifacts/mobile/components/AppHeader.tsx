import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useDrawer } from "@/contexts/DrawerContext";
import { useColors } from "@/hooks/useColors";

import type { ReactNode } from "react";

export function AppHeader({
  title,
  subtitle,
  showBack,
  right,
  variant = "solid",
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: ReactNode;
  variant?: "solid" | "gradient" | "transparent";
}) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { open } = useDrawer();
  const topInset = Platform.OS === "web" ? Math.max(insets.top, 12) : insets.top;

  const content = (
    <View style={{ paddingTop: topInset + 6, paddingBottom: 14, paddingHorizontal: 18 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => { showBack ? router.back() : open(); }}
          hitSlop={12}
          style={({ pressed }) => ({
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: variant === "gradient" ? "rgba(255,255,255,0.18)" : colors.secondary,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons
            name={showBack ? "chevron-back" : "menu"}
            size={20}
            color={variant === "gradient" ? "#fff" : colors.primary}
          />
        </Pressable>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 16,
              color: variant === "gradient" ? "#fff" : colors.foreground,
              letterSpacing: -0.2,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 11,
                color: variant === "gradient" ? "rgba(255,255,255,0.85)" : colors.mutedForeground,
                marginTop: 2,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={{ minWidth: 38, alignItems: "flex-end" }}>
          {right ?? <View style={{ width: 38 }} />}
        </View>
      </View>
    </View>
  );

  if (variant === "gradient") {
    return (
      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {content}
      </LinearGradient>
    );
  }
  if (variant === "transparent") {
    return content;
  }
  return <View style={{ backgroundColor: colors.background }}>{content}</View>;
}
