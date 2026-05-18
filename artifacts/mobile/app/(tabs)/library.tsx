import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { LibraryItemCard } from "@/components/LibraryItemCard";
import { Card, EmptyState } from "@/components/ui";
import { LIBRARY_ITEMS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { matchesLibraryQuery } from "@/lib/library-resources";

export default function LibraryScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const [query, setQuery] = useState("");

  const currentLibrary = state.library && state.library.length > 0 ? state.library : LIBRARY_ITEMS;
  const pdfItems = useMemo(
    () => currentLibrary.filter((it) => it.type === "PDF" && matchesLibraryQuery(it, query)),
    [query, currentLibrary],
  );

  const bottomPad = Platform.OS === "web" ? 100 : insets.bottom + 90;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Library" subtitle="PDF documents" />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Card
          padding={0}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 4,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Ionicons name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search PDFs"
            placeholderTextColor={colors.mutedForeground}
            style={{
              flex: 1,
              paddingVertical: 12,
              fontFamily: "Inter_500Medium",
              fontSize: 14,
              color: colors.foreground,
              ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
            }}
          />
          {query ? (
            <Pressable onPress={() => { setQuery(""); }} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </Card>

        {pdfItems.length === 0 ? (
          <EmptyState
            icon="search"
            title="Nothing matches"
            description="Try a different search keyword."
          />
        ) : (
          pdfItems.map((item) => (
            <LibraryItemCard
              key={item.id}
              item={item}
              onOpen={(it) => {
                if (it.type !== "PDF") return;
                if (!it.pdfUrl) {
                  Alert.alert(it.title, "This document is not available yet.");
                  return;
                }
                router.push(`/library/pdf/${it.id}`);
              }}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
