import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  PremiumLockBadge,
  Pill,
  PrimaryButton,
  ProgressBar,
  SectionHeading,
} from "@/components/ui";
import { MODULES, lessonsForAppLanguage } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ModuleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();

  const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;
  const module = currentModules.find((m) => m.id === id);
  const lessons = useMemo(
    () => (module ? lessonsForAppLanguage(module.lessons, state.language) : []),
    [module, state.language],
  );
  if (!module) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Module" showBack />
        <Text style={{ padding: 20, color: colors.mutedForeground }}>Module not found.</Text>
      </View>
    );
  }

  const completedCount = lessons.filter((l) => state.completedLessons.includes(l.id)).length;
  const progress = lessons.length > 0 ? completedCount / lessons.length : 0;
  const allLessonsDone = lessons.length > 0 && completedCount === lessons.length;
  const examPassed = state.passedExams.includes(module.id);
  const moduleLocked = module.isPremium && !state.isPremium;
  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={module.title} subtitle={module.level} showBack />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[module.color, module.color + "C8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 22, padding: 20 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: "rgba(255,255,255,0.2)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name={module.icon as keyof typeof Ionicons.glyphMap}
                size={28}
                color="#fff"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                MODULE · {module.level.toUpperCase()}
              </Text>
              <Text
                style={{
                  color: "#fff",
                  fontFamily: "Inter_700Bold",
                  fontSize: 20,
                  marginTop: 2,
                  letterSpacing: -0.3,
                }}
              >
                {module.title}
              </Text>
            </View>
          </View>
          <Text
            style={{
              color: "rgba(255,255,255,0.95)",
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              marginTop: 14,
              lineHeight: 19,
            }}
          >
            {module.description}
          </Text>
          <View style={{ marginTop: 16 }}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}
            >
              <Text
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                }}
              >
                {completedCount}/{lessons.length} lessons
              </Text>
              <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12 }}>
                {Math.round(progress * 100)}%
              </Text>
            </View>
            <ProgressBar
              progress={progress}
              color="#fff"
              trackColor="rgba(255,255,255,0.22)"
              height={8}
            />
          </View>
        </LinearGradient>

        {moduleLocked ? (
          <Card
            style={{
              marginTop: 16,
              backgroundColor: colors.gold + "12",
              borderColor: colors.gold + "55",
              alignItems: "center",
            }}
          >
            <Ionicons name="lock-closed" size={32} color={colors.gold} />
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 16,
                marginTop: 12,
              }}
            >
              Premium module
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                marginTop: 6,
                textAlign: "center",
                lineHeight: 19,
              }}
            >
              Upgrade to FX Academy Pro Premium to unlock {module.title} and all advanced lessons.
            </Text>
            <View style={{ marginTop: 14, width: "100%" }}>
              <PrimaryButton
                label="Unlock with Premium"
                icon="star"
                onPress={() => { router.push("/premium"); }}
              />
            </View>
          </Card>
        ) : null}

        <View style={{ marginTop: 22 }}>
          <SectionHeading title="Lessons" />
          {lessons.map((lesson, idx) => {
            const completed = state.completedLessons.includes(lesson.id);
            const lessonLocked = lesson.isPremium && !state.isPremium;

            return (
              <Pressable
                key={lesson.id}
                onPress={() => {
                  if (lessonLocked) {
                    Alert.alert("Premium lesson", "Upgrade to unlock this lesson.");
                    return;
                  }
                  router.push(`/lesson/${lesson.id}`);
                }}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 10 })}
              >
                <Card padding={14}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        backgroundColor: completed ? colors.success + "1F" : module.color + "1A",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {completed ? (
                        <Ionicons name="checkmark" size={18} color={colors.success} />
                      ) : (
                        <Text
                          style={{ color: module.color, fontFamily: "Inter_700Bold", fontSize: 14 }}
                        >
                          {idx + 1}
                        </Text>
                      )}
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
                            fontSize: 14,
                            flexShrink: 1,
                          }}
                        >
                          {lesson.title}
                        </Text>
                        {lessonLocked ? <PremiumLockBadge small /> : null}
                      </View>
                      <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                        <Pill
                          label={`${lesson.duration} min`}
                          icon="time"
                          color={colors.mutedForeground}
                          background={colors.muted}
                        />
                        <Pill
                          label={`+${lesson.xp} XP`}
                          icon="star"
                          color={colors.accentDark}
                          background={colors.accent + "26"}
                        />
                      </View>
                    </View>
                    <Ionicons
                      name={lessonLocked ? "lock-closed" : "chevron-forward"}
                      size={18}
                      color={colors.mutedForeground}
                    />
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>

        {/* Final exam */}
        <View style={{ marginTop: 16 }}>
          <Card
            style={{
              backgroundColor: examPassed
                ? colors.success + "10"
                : allLessonsDone
                  ? colors.primary + "10"
                  : colors.muted,
              borderColor: examPassed
                ? colors.success + "55"
                : allLessonsDone
                  ? colors.primary + "55"
                  : colors.border,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: examPassed
                    ? colors.success
                    : allLessonsDone
                      ? colors.primary
                      : colors.mutedForeground + "30",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={examPassed ? "ribbon" : "document-text"} size={22} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}
                >
                  Final exam
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  {examPassed
                    ? "Certified — view your certificate"
                    : allLessonsDone
                      ? "Pass with 70% to earn your certificate"
                      : "Complete all lessons to unlock"}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 14 }}>
              {examPassed ? (
                <PrimaryButton
                  label="View certificate"
                  icon="ribbon"
                  variant="outline"
                  onPress={() => { router.push("/certificates"); }}
                />
              ) : (
                <PrimaryButton
                  label="Take final exam"
                  icon="play"
                  disabled={!allLessonsDone || moduleLocked}
                  onPress={() => { router.push(`/quiz/exam-${module.id}`); }}
                />
              )}
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}
