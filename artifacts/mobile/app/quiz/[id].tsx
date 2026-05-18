import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PrimaryButton, ProgressBar } from "@/components/ui";
import { MODULES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

import type { Question } from "@/constants/data";

interface QuizSource {
  id: string;
  title: string;
  subtitle: string;
  questions: Question[];
  isExam: boolean;
  moduleId: string;
  rewardXp: number;
}

function resolveQuiz(id: string): QuizSource | null {
  if (id.startsWith("exam-")) {
    const moduleId = id.replace("exam-", "");
    const module = MODULES.find((m) => m.id === moduleId);
    if (!module) return null;
    return {
      id,
      title: `${module.title} · Final exam`,
      subtitle: "Pass with 70% to earn your certificate",
      questions: module.finalExam,
      isExam: true,
      moduleId,
      rewardXp: 250,
    };
  }
  const lesson = MODULES.flatMap((m) => m.lessons).find((l) => l.id === id);
  const module = lesson ? MODULES.find((m) => m.id === lesson.moduleId) : null;
  if (!lesson || !module) return null;
  return {
    id,
    title: `${lesson.title} · Quiz`,
    subtitle: module.title,
    questions: lesson.quiz,
    isExam: false,
    moduleId: module.id,
    rewardXp: 50,
  };
}

export default function QuizScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { passQuiz, passExam } = useApp();

  const quiz = useMemo(() => resolveQuiz(id ?? ""), [id]);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!quiz) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Quiz" showBack />
        <Text style={{ padding: 20, color: colors.mutedForeground }}>Quiz not found.</Text>
      </View>
    );
  }

  const total = quiz.questions.length;
  const answered = Object.keys(answers).length;
  const correctCount = quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const passThreshold = Math.ceil(total * 0.7);
  const passed = correctCount >= passThreshold;

  const handleSelect = (qid: string, idx: number) => {
    if (submitted) return;
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setAnswers((a) => ({ ...a, [qid]: idx }));
  };

  const handleSubmit = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(
        passed
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning,
      );
    }
    setSubmitted(true);
    if (passed) {
      if (quiz.isExam) {
        passExam(quiz.moduleId, quiz.rewardXp);
      } else {
        passQuiz(`${quiz.id}-quiz`, quiz.rewardXp);
      }
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={quiz.isExam ? "Final exam" : "Quiz"} subtitle={quiz.subtitle} showBack />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            letterSpacing: -0.4,
            lineHeight: 28,
          }}
        >
          {quiz.title}
        </Text>

        {!submitted ? (
          <View style={{ marginTop: 14 }}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}
            >
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                }}
              >
                Answered {answered}/{total}
              </Text>
              <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold", fontSize: 12 }}>
                {Math.round((answered / total) * 100)}%
              </Text>
            </View>
            <ProgressBar progress={answered / total} />
          </View>
        ) : (
          <Card
            style={{
              marginTop: 14,
              backgroundColor: passed ? colors.success + "10" : colors.danger + "10",
              borderColor: passed ? colors.success + "55" : colors.danger + "55",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  backgroundColor: passed ? colors.success : colors.danger,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={passed ? "trophy" : "refresh"} size={26} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 18 }}
                >
                  {passed ? "Passed" : "Almost there"}
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 13,
                    marginTop: 4,
                  }}
                >
                  Score: {correctCount}/{total} · Threshold: {passThreshold}/{total}
                </Text>
                {passed ? (
                  <Text
                    style={{
                      color: colors.success,
                      fontFamily: "Inter_700Bold",
                      fontSize: 13,
                      marginTop: 6,
                    }}
                  >
                    +{quiz.rewardXp} XP earned
                  </Text>
                ) : (
                  <Text
                    style={{
                      color: colors.danger,
                      fontFamily: "Inter_500Medium",
                      fontSize: 12,
                      marginTop: 6,
                    }}
                  >
                    Review the lesson and try again — every retry is free.
                  </Text>
                )}
              </View>
            </View>
          </Card>
        )}

        {quiz.questions.map((q, qi) => {
          const selected = answers[q.id];
          return (
            <Card key={q.id} style={{ marginTop: 14 }}>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 11,
                  letterSpacing: 0.5,
                }}
              >
                QUESTION {qi + 1} OF {total}
              </Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_700Bold",
                  fontSize: 16,
                  marginTop: 6,
                  lineHeight: 22,
                }}
              >
                {q.prompt}
              </Text>
              <View style={{ marginTop: 14, gap: 8 }}>
                {q.options.map((opt, oi) => {
                  const isSelected = selected === oi;
                  const isCorrect = q.correctIndex === oi;
                  let bg = colors.muted;
                  let borderColor = colors.border;
                  let textColor = colors.foreground;
                  let icon: keyof typeof Ionicons.glyphMap | null = null;

                  if (submitted) {
                    if (isCorrect) {
                      bg = colors.success + "1F";
                      borderColor = colors.success;
                      textColor = "#065F46";
                      icon = "checkmark-circle";
                    } else if (isSelected && !isCorrect) {
                      bg = colors.danger + "1A";
                      borderColor = colors.danger;
                      textColor = "#7F1D1D";
                      icon = "close-circle";
                    }
                  } else if (isSelected) {
                    bg = colors.primary + "12";
                    borderColor = colors.primary;
                  }

                  return (
                    <Pressable
                      key={oi}
                      onPress={() => { handleSelect(q.id, oi); }}
                      style={({ pressed }) => ({
                        padding: 12,
                        borderRadius: 12,
                        backgroundColor: bg,
                        borderWidth: 1.5,
                        borderColor,
                        opacity: pressed && !submitted ? 0.85 : 1,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      })}
                    >
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          borderWidth: 2,
                          borderColor: isSelected ? colors.primary : colors.border,
                          backgroundColor:
                            isSelected && !submitted ? colors.primary : "transparent",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {isSelected && !submitted ? (
                          <View
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: "#fff",
                            }}
                          />
                        ) : null}
                      </View>
                      <Text
                        style={{
                          color: textColor,
                          fontFamily: "Inter_500Medium",
                          fontSize: 14,
                          flex: 1,
                          lineHeight: 20,
                        }}
                      >
                        {opt}
                      </Text>
                      {icon ? (
                        <Ionicons
                          name={icon}
                          size={18}
                          color={isCorrect ? colors.success : colors.danger}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
              {submitted ? (
                <View
                  style={{
                    marginTop: 12,
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor: colors.secondary,
                  }}
                >
                  <Text
                    style={{
                      color: colors.primary,
                      fontFamily: "Inter_700Bold",
                      fontSize: 12,
                      marginBottom: 4,
                    }}
                  >
                    EXPLANATION
                  </Text>
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_400Regular",
                      fontSize: 13,
                      lineHeight: 19,
                    }}
                  >
                    {q.explanation}
                  </Text>
                </View>
              ) : null}
            </Card>
          );
        })}

        <View style={{ marginTop: 20, gap: 10 }}>
          {!submitted ? (
            <PrimaryButton
              label="Submit answers"
              icon="checkmark-done"
              disabled={answered < total}
              onPress={handleSubmit}
            />
          ) : passed ? (
            <PrimaryButton label="Done" icon="arrow-back" onPress={() => { router.back(); }} />
          ) : (
            <View style={{ gap: 10 }}>
              <PrimaryButton label="Retry quiz" icon="refresh" onPress={handleRetry} />
              <PrimaryButton
                label="Back to lesson"
                variant="outline"
                onPress={() => { router.back(); }}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
