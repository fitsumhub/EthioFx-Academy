import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, EmptyState } from "@/components/ui";
import { LIBRARY_ITEMS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { matchesLibraryQuery } from "@/lib/library-resources";

/** Mobile-first: compact phones first; wider layouts only above this width. */
const WIDE_BREAKPOINT = 640;

export default function VideoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState("");

  const currentLibrary = state.library && state.library.length > 0 ? state.library : LIBRARY_ITEMS;
  const isWide = width >= WIDE_BREAKPOINT;
  const gutter = isWide ? 20 : 12;
  const bottomPad = Platform.OS === "web" ? Math.max(100, insets.bottom + 24) : insets.bottom + 88;

  const videoItems = useMemo(
    () => currentLibrary.filter((it) => it.type === "Video" && matchesLibraryQuery(it, query)),
    [query, currentLibrary],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Videos" subtitle="Watch and learn" />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: gutter,
          paddingTop: 8,
          paddingBottom: bottomPad,
          maxWidth: isWide ? 720 : undefined,
          alignSelf: isWide ? "center" : "stretch",
          width: "100%",
        }}
        showsVerticalScrollIndicator={false}
      >
        <Card
          padding={0}
          style={{
            paddingHorizontal: isWide ? 14 : 12,
            paddingVertical: isWide ? 10 : 8,
            minHeight: isWide ? 44 : 48,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Ionicons name="search" size={20} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search videos"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Search videos"
            style={{
              flex: 1,
              paddingVertical: Platform.OS === "ios" ? 12 : 10,
              fontFamily: "Inter_500Medium",
              fontSize: isWide ? 14 : 16,
              color: colors.foreground,
              ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
            }}
          />
          {query ? (
            <Pressable
              onPress={() => { setQuery(""); }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={22} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </Card>

        {videoItems.length === 0 ? (
          <EmptyState
            icon="videocam-outline"
            title="No videos"
            description="Try a different search or check back later."
          />
        ) : (
          videoItems.map((item, i) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Video: ${item.title}`}
              style={{ marginBottom: isWide ? 18 : 14 }}
            >
              <Card style={{ padding: 0, overflow: "hidden" }}>
                <View
                  style={{
                    aspectRatio: 16 / 9,
                    backgroundColor: i % 2 === 0 ? "#111827" : "#1F2937",
                  }}
                >
                  {item.thumbnailUrl ? (
                    <Image
                      source={{ uri: item.thumbnailUrl }}
                      resizeMode="cover"
                      style={{ width: "100%", height: "100%" }}
                    />
                  ) : (
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                      <Ionicons name="film-outline" size={36} color="#E5E7EB" />
                    </View>
                  )}
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      right: gutter > 12 ? 12 : 8,
                      bottom: 10,
                      borderRadius: 8,
                      backgroundColor: "rgba(0,0,0,0.75)",
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                    }}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontFamily: "Inter_600SemiBold",
                        fontSize: isWide ? 11 : 12,
                      }}
                    >
                      {item.duration ?? "Video"}
                    </Text>
                  </View>
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      left: gutter > 12 ? 12 : 8,
                      bottom: 10,
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: "rgba(0,0,0,0.55)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="play" size={18} color="#fff" style={{ marginLeft: 3 }} />
                  </View>
                </View>
                <View
                  style={{
                    paddingHorizontal: isWide ? 14 : gutter,
                    paddingVertical: isWide ? 12 : 14,
                  }}
                >
                  <Text
                    numberOfLines={isWide ? 3 : 2}
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_700Bold",
                      fontSize: isWide ? 15 : 16,
                      lineHeight: isWide ? 20 : 22,
                    }}
                  >
                    {item.title}
                  </Text>
                  <Text
                    numberOfLines={isWide ? 3 : 2}
                    style={{
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                      fontSize: isWide ? 13 : 14,
                      marginTop: 6,
                      lineHeight: isWide ? 18 : 20,
                    }}
                  >
                    {item.description}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                      marginTop: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.primary,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: isWide ? 12 : 13,
                      }}
                    >
                      {item.language}
                    </Text>
                    <View
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: colors.border,
                      }}
                    />
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_500Medium",
                        fontSize: isWide ? 12 : 13,
                      }}
                    >
                      {item.isPremium ? "Premium" : "Free"}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}
