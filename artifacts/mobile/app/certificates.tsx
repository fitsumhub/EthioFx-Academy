import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, EmptyState, PrimaryButton } from "@/components/ui";
import { MODULES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function CertificatesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { state } = useApp();
  const earned = MODULES.filter((m) => state.passedExams.includes(m.id));
  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  const handleShareCertificate = (moduleTitle: string, verifyCode: string) => {
    const message = `I just earned the ${moduleTitle} certificate on FX Academy Pro. Verification: ${verifyCode}`;
    if (Platform.OS === "web" && typeof navigator !== "undefined" && "share" in navigator) {
      (navigator as Navigator & { share?: (data: { text: string }) => Promise<void> })
        .share?.({ text: message })
        .catch(() => {});
      return;
    }
    Alert.alert("Certificate verification", message);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Certificates" subtitle="Earn one per module" showBack />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        {earned.length === 0 ? (
          <EmptyState
            icon="ribbon-outline"
            title="No certificates yet"
            description="Complete all lessons in a module and pass the final exam with at least 70% to earn your first certificate."
            actionLabel="Browse modules"
            onAction={() => { router.push("/learn"); }}
          />
        ) : (
          earned.map((m) => (
            <View key={m.id} style={{ marginBottom: 16 }}>
              <LinearGradient
                colors={[m.color, m.color + "C0"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 22, padding: 22 }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Ionicons name="ribbon" size={22} color="#fff" />
                    <Text
                      style={{
                        color: "#fff",
                        fontFamily: "Inter_700Bold",
                        fontSize: 14,
                        letterSpacing: 1,
                      }}
                    >
                      CERTIFICATE OF COMPLETION
                    </Text>
                  </View>
                  <Ionicons name="shield-checkmark" size={20} color="rgba(255,255,255,0.8)" />
                </View>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontFamily: "Inter_500Medium",
                    fontSize: 12,
                    marginTop: 24,
                  }}
                >
                  This certifies that
                </Text>
                <Text
                  style={{
                    color: "#fff",
                    fontFamily: "Inter_700Bold",
                    fontSize: 24,
                    marginTop: 4,
                    letterSpacing: -0.5,
                  }}
                >
                  {state.name}
                </Text>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.85)",
                    fontFamily: "Inter_400Regular",
                    fontSize: 13,
                    marginTop: 12,
                    lineHeight: 19,
                  }}
                >
                  has successfully completed the
                </Text>
                <Text
                  style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 }}
                >
                  {m.title}
                </Text>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.85)",
                    fontFamily: "Inter_400Regular",
                    fontSize: 13,
                    marginTop: 4,
                  }}
                >
                  module of FX Academy Pro · {m.level}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 24,
                    alignItems: "flex-end",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: "rgba(255,255,255,0.7)",
                        fontFamily: "Inter_500Medium",
                        fontSize: 10,
                        letterSpacing: 1,
                      }}
                    >
                      ISSUED
                    </Text>
                    <Text
                      style={{
                        color: "#fff",
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {new Date().toLocaleDateString("en-GB")}
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: "rgba(255,255,255,0.7)",
                        fontFamily: "Inter_500Medium",
                        fontSize: 10,
                        letterSpacing: 1,
                        textAlign: "right",
                      }}
                    >
                      VERIFICATION
                    </Text>
                    <Text
                      style={{
                        color: "#fff",
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 12,
                        marginTop: 2,
                        textAlign: "right",
                      }}
                    >
                      FXA-{m.id.toUpperCase()}-{state.xp}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
              <View style={{ marginTop: 12 }}>
                <PrimaryButton
                  label="Share certificate"
                  icon="share-social"
                  variant="outline"
                  onPress={() =>
                    { handleShareCertificate(m.title, `FXA-${m.id.toUpperCase()}-${state.xp}`); }
                  }
                />
              </View>
            </View>
          ))
        )}

        {earned.length > 0 && earned.length < MODULES.length ? (
          <Card style={{ marginTop: 4, alignItems: "center" }}>
            <Ionicons name="trophy" size={28} color={colors.gold} />
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 16,
                marginTop: 8,
                textAlign: "center",
              }}
            >
              {MODULES.length - earned.length} more to collect
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                marginTop: 4,
                textAlign: "center",
              }}
            >
              Complete every module to earn the full FX Academy Pro distinction.
            </Text>
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}
