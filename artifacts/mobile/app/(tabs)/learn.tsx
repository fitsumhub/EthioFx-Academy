import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PremiumLockBadge, Pill, ProgressBar, SectionHeading } from "@/components/ui";
import { MODULES, lessonsForAppLanguage } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function LearnScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;
  const bottomPad = Platform.OS === "web" ? 100 : insets.bottom + 90;

  const totalLessonsInLanguage = useMemo(
    () =>
      currentModules.reduce(
        (acc, m) => acc + lessonsForAppLanguage(m.lessons, state.language).length,
        0,
      ),
    [state.language, currentModules],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Learn" subtitle="From Basics to Mastery" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Card
          style={{
            backgroundColor: colors.primary,
            borderColor: colors.primary,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: "rgba(255,255,255,0.18)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="school" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                YOUR PATH
              </Text>
              <Text
                style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16, marginTop: 2 }}
              >
                Structured Forex Curriculum
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                4 modules · {totalLessonsInLanguage} lessons · earn certificates
              </Text>
            </View>
          </View>
        </Card>

        <View style={{ marginTop: 22 }}>
          <SectionHeading title="Modules" />
          {currentModules.map((m) => {
            const modLessons = lessonsForAppLanguage(m.lessons, state.language);
            const completedInModule = modLessons.filter((l) =>
              state.completedLessons.includes(l.id),
            ).length;
            const progress = modLessons.length > 0 ? completedInModule / modLessons.length : 0;
            const locked = m.isPremium && !state.isPremium;
            const examPassed = state.passedExams.includes(m.id);

            return (
              <Card
                key={m.id}
                style={{ marginBottom: 12 }}
                onPress={() => { router.push(`/module/${m.id}`); }}
              >
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 14 }}>
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      backgroundColor: m.color + "1A",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name={m.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={m.color}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        flexWrap: "wrap",
                      }}
                    >
                      <Text
                        style={{
                          color: colors.foreground,
                          fontFamily: "Inter_700Bold",
                          fontSize: 15,
                          letterSpacing: -0.2,
                        }}
                      >
                        {m.title}
                      </Text>
                      {locked ? <PremiumLockBadge small /> : null}
                      {examPassed ? (
                        <Pill
                          label="Certified"
                          icon="ribbon"
                          color={colors.success}
                          background={colors.success + "1F"}
                        />
                      ) : null}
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
                      {m.description}
                    </Text>

                    <View style={{ marginTop: 12 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          marginBottom: 6,
                        }}
                      >
                        <Text
                          style={{
                            color: colors.mutedForeground,
                            fontFamily: "Inter_500Medium",
                            fontSize: 11,
                          }}
                        >
                          {completedInModule}/{modLessons.length} lessons · {m.level}
                        </Text>
                        <Text style={{ color: m.color, fontFamily: "Inter_700Bold", fontSize: 11 }}>
                          {Math.round(progress * 100)}%
                        </Text>
                      </View>
                      <ProgressBar progress={progress} color={m.color} />
                    </View>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
