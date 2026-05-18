import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import React from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";

import { Card, PremiumLockBadge, Pill } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { LIBRARY_TYPE_META } from "@/lib/library-resources";

import type { LibraryItem } from "@/constants/data";

type Props = {
  item: LibraryItem;
  onOpen?: (item: LibraryItem) => void;
};

export function LibraryItemCard({ item, onOpen }: Props) {
  const colors = useColors();
  const { state, toggleBookmark, toggleDownload } = useApp();
  const meta = LIBRARY_TYPE_META[item.type];
  const bookmarked = state.bookmarks.includes(item.id);
  const downloaded = state.downloads.includes(item.id);
  const locked = item.isPremium && !state.isPremium;

  const handlePress = () => {
    if (item.isPremium && !state.isPremium) {
      Alert.alert("Premium content", "Upgrade to Premium to access this resource.");
      return;
    }
    if (onOpen) {
      onOpen(item);
      return;
    }
    if (Platform.OS !== "web") Haptics.selectionAsync();
    Alert.alert(
      item.title,
      "Opening resource…\n\n(In a production app this would open the PDF or video player.)",
    );
  };

  return (
    <Card style={{ marginBottom: 10 }} onPress={handlePress}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {item.type === "PDF" && item.thumbnailUrl ? (
          <View
            style={{
              width: 56,
              height: 72,
              borderRadius: 12,
              overflow: "hidden",
              backgroundColor: meta.color + "1F",
            }}
          >
            <Image
              source={{ uri: item.thumbnailUrl }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
            <View
              style={{
                position: "absolute",
                right: 6,
                bottom: 6,
                width: 26,
                height: 26,
                borderRadius: 8,
                backgroundColor: "rgba(0,0,0,0.45)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="document-text" size={14} color="#fff" />
            </View>
          </View>
        ) : (
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: meta.color + "1F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name={meta.icon} size={22} color={meta.color} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 14,
                flexShrink: 1,
              }}
            >
              {item.title}
            </Text>
            {locked ? <PremiumLockBadge small /> : null}
          </View>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 4,
              lineHeight: 17,
            }}
            numberOfLines={2}
          >
            {item.description}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 8,
              flexWrap: "wrap",
            }}
          >
            <Pill label={item.type} color={meta.color} background={meta.color + "1A"} />
            <Pill
              label={item.language}
              color={colors.primary}
              background={colors.secondary}
              icon={item.language === "Amharic" ? "language" : "globe"}
            />
            {item.duration ? (
              <Pill
                label={item.duration}
                icon="time"
                color={colors.mutedForeground}
                background={colors.muted}
              />
            ) : null}
            {item.size ? (
              <Pill
                label={item.size}
                icon="cloud-download"
                color={colors.mutedForeground}
                background={colors.muted}
              />
            ) : null}
          </View>
        </View>
        <View style={{ alignItems: "center", gap: 10 }}>
          <Pressable hitSlop={10} onPress={() => { toggleBookmark(item.id); }}>
            <Ionicons
              name={bookmarked ? "bookmark" : "bookmark-outline"}
              size={20}
              color={bookmarked ? colors.gold : colors.mutedForeground}
            />
          </Pressable>
          <Pressable hitSlop={10} onPress={() => { toggleDownload(item.id); }}>
            <Ionicons
              name={downloaded ? "checkmark-circle" : "download-outline"}
              size={20}
              color={downloaded ? colors.success : colors.mutedForeground}
            />
          </Pressable>
        </View>
      </View>
    </Card>
  );
}
