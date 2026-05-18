import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, Pill, PrimaryButton } from "@/components/ui";
import { AMHARIC_ZERO_TO_HERO_PDF_TITLE, getAmharicLessonPdfReference } from "@/constants/amharic";
import { MODULES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function LessonScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, completeLesson } = useApp();

  const lesson = MODULES.flatMap((m) => m.lessons).find((l) => l.id === id);
  const module = lesson ? MODULES.find((m) => m.id === lesson.moduleId) : null;

  if (!lesson || !module) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Lesson" showBack />
        <Text style={{ padding: 20, color: colors.mutedForeground }}>Lesson not found.</Text>
      </View>
    );
  }

  const completed = state.completedLessons.includes(lesson.id);
  const quizPassed = state.passedQuizzes.includes(`${lesson.id}-quiz`);
  const pdfRef = getAmharicLessonPdfReference(lesson.id);
  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={module.title} subtitle={`Lesson · ${lesson.duration} min`} showBack />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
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
          {completed ? (
            <Pill
              label="Completed"
              icon="checkmark-circle"
              color={colors.success}
              background={colors.success + "1F"}
            />
          ) : null}
        </View>

        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 26,
            letterSpacing: -0.5,
            lineHeight: 32,
          }}
        >
          {lesson.title}
        </Text>
        <Text
          style={{
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 15,
            lineHeight: 23,
            marginTop: 12,
          }}
        >
          {lesson.intro}
        </Text>

        {pdfRef ? (
          <Card
            style={{
              marginTop: 18,
              borderColor: colors.primary + "44",
              backgroundColor: colors.primary + "08",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Ionicons name="document-text" size={20} color={colors.primary} />
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: "Inter_700Bold",
                  fontSize: 13,
                  letterSpacing: 0.2,
                  flex: 1,
                }}
              >
                ምንጭ ማስታወሻ · {AMHARIC_ZERO_TO_HERO_PDF_TITLE}
              </Text>
            </View>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_500Medium",
                fontSize: 12,
                marginBottom: 8,
              }}
            >
              {pdfRef.pagesLabel}
            </Text>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                lineHeight: 22,
              }}
            >
              {pdfRef.note}
            </Text>
          </Card>
        ) : null}

        {lesson.sections.map((sec, i) => (
          <Card key={i} style={{ marginTop: 16 }}>
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_700Bold",
                fontSize: 14,
                letterSpacing: 0.3,
              }}
            >
              {sec.heading.toUpperCase()}
            </Text>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_400Regular",
                fontSize: 14.5,
                lineHeight: 22,
                marginTop: 8,
              }}
            >
              {sec.body}
            </Text>
            {sec.bullets ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                {sec.bullets.map((b, j) => (
                  <View key={j} style={{ flexDirection: "row", gap: 8 }}>
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: colors.accent,
                        marginTop: 8,
                      }}
                    />
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_400Regular",
                        fontSize: 14,
                        lineHeight: 21,
                        flex: 1,
                      }}
                    >
                      {b}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        ))}

        {/* Tips */}
        {lesson.tips.length > 0 ? (
          <Card
            style={{
              marginTop: 16,
              backgroundColor: colors.accent + "12",
              borderColor: colors.accent + "55",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Ionicons name="bulb" size={18} color={colors.accentDark} />
              <Text
                style={{
                  color: colors.accentDark,
                  fontFamily: "Inter_700Bold",
                  fontSize: 14,
                  letterSpacing: 0.3,
                }}
              >
                TIPS
              </Text>
            </View>
            {lesson.tips.map((t, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 8, marginTop: i === 0 ? 0 : 8 }}>
                <Text
                  style={{ color: colors.accentDark, fontFamily: "Inter_700Bold", fontSize: 14 }}
                >
                  •
                </Text>
                <Text
                  style={{
                    color: "#0E5750",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                    lineHeight: 20,
                    flex: 1,
                  }}
                >
                  {t}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        {/* Warnings */}
        {lesson.warnings.length > 0 ? (
          <Card
            style={{
              marginTop: 12,
              backgroundColor: colors.danger + "10",
              borderColor: colors.danger + "55",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Ionicons name="warning" size={18} color={colors.danger} />
              <Text
                style={{
                  color: colors.danger,
                  fontFamily: "Inter_700Bold",
                  fontSize: 14,
                  letterSpacing: 0.3,
                }}
              >
                WARNINGS
              </Text>
            </View>
            {lesson.warnings.map((w, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 8, marginTop: i === 0 ? 0 : 8 }}>
                <Text style={{ color: colors.danger, fontFamily: "Inter_700Bold", fontSize: 14 }}>
                  •
                </Text>
                <Text
                  style={{
                    color: "#7F1D1D",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                    lineHeight: 20,
                    flex: 1,
                  }}
                >
                  {w}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        {/* CTAs */}
        <View style={{ marginTop: 20, gap: 10 }}>
          <PrimaryButton
            label={completed ? "Lesson completed" : "Mark as complete"}
            icon={completed ? "checkmark-circle" : "checkmark"}
            variant={completed ? "outline" : "primary"}
            disabled={completed}
            onPress={() => { completeLesson(lesson.id, lesson.xp); }}
          />
          {lesson.quiz.length > 0 ? (
            <PrimaryButton
              label={quizPassed ? "Quiz passed · Retake" : "Take quiz"}
              icon="help-circle"
              variant={quizPassed ? "outline" : "accent"}
              onPress={() => { router.push(`/quiz/${lesson.id}`); }}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
