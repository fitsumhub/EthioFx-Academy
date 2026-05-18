import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { AppHeader } from "@/components/AppHeader";
import { LIBRARY_ITEMS } from "@/constants/data";
import { useColors } from "@/hooks/useColors";
import { pdfViewerUri } from "@/lib/pdf-viewer";

export default function LibraryPdfScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const item = useMemo(() => LIBRARY_ITEMS.find((it) => it.id === id && it.type === "PDF"), [id]);

  const uri = item?.pdfUrl ? pdfViewerUri(item.pdfUrl) : "";

  const bottomPad = Platform.OS === "web" ? 12 : insets.bottom;

  if (!item || !item.pdfUrl) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Library" subtitle="PDF" showBack />
        <Text
          style={{ padding: 20, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}
        >
          Document not found.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={item.title} subtitle="PDF · In-app viewer" showBack />

      <View style={{ flex: 1, paddingHorizontal: 12, paddingBottom: bottomPad }}>
        {item.thumbnailUrl ? (
          <View
            style={{
              marginBottom: 10,
              borderRadius: 14,
              overflow: "hidden",
              height: 120,
              backgroundColor: colors.muted,
            }}
          >
            <Image
              source={{ uri: item.thumbnailUrl }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          </View>
        ) : null}

        {error ? (
          <View style={{ padding: 16, gap: 10 }}>
            <Text
              style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 15 }}
            >
              Could not load PDF
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                lineHeight: 20,
              }}
            >
              {error}
            </Text>
            <Pressable
              onPress={() => {
                setError(null);
                setLoading(true);
                setRetryNonce((n) => n + 1);
              }}
              style={({ pressed }) => ({
                alignSelf: "flex-start",
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 12,
                backgroundColor: colors.secondary,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="refresh" size={18} color={colors.primary} />
              <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
                Try again
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View
          style={{ flex: 1, borderRadius: 14, overflow: "hidden", backgroundColor: colors.muted }}
        >
          {loading && !error ? (
            <View
              style={{
                ...StyleSheet.absoluteFillObject,
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
                backgroundColor: colors.background + "CC",
              }}
              pointerEvents="none"
            >
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : null}

          {!error ? (
            <WebView
              key={`${uri}-${retryNonce}`}
              source={{ uri }}
              style={{ flex: 1, backgroundColor: "transparent" }}
              onLoadStart={() => {
                setError(null);
                setLoading(true);
              }}
              onLoadEnd={() => { setLoading(false); }}
              onError={() => {
                setLoading(false);
                setError("Check your connection and try again.");
              }}
              onHttpError={() => {
                setLoading(false);
                setError("The document could not be loaded from the server.");
              }}
              setSupportMultipleWindows={false}
              originWhitelist={["*"]}
              allowsInlineMediaPlayback
            />
          ) : (
            <View
              style={{
                flex: 1,
                minHeight: 280,
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
              }}
            >
              <Ionicons name="cloud-offline-outline" size={40} color={colors.mutedForeground} />
              <Text
                style={{
                  marginTop: 12,
                  textAlign: "center",
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                Use “Try again” above to reload the document.
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
