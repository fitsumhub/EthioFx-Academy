import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, Pill, PrimaryButton, ProgressBar, SectionHeading, StatTile } from "@/components/ui";
import { MODULES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

const MARKET_CARDS = [
  { pair: "EUR/USD", price: "1.0842", change: "+0.18%", up: true },
  { pair: "GBP/JPY", price: "192.40", change: "-0.34%", up: false },
  { pair: "XAU/USD", price: "2335.50", change: "+0.62%", up: true },
  { pair: "USD/ETB", price: "57.42", change: "+0.04%", up: true },
];

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, level, completedLessonCount, totalLessons } = useApp();
  const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;

  const continueLesson = (() => {
    for (const m of currentModules) {
      for (const l of m.lessons) {
        if (!state.completedLessons.includes(l.id)) {
          return { lesson: l, module: m };
        }
      }
    }
    return null;
  })();

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  const bottomPad = Platform.OS === "web" ? 100 : insets.bottom + 90;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="FX Academy Pro"
        right={
          <Pressable
            onPress={() => { router.push("/premium"); }}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: colors.gold + "26",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name="star" size={12} color={colors.gold} />
            <Text style={{ color: "#A56500", fontFamily: "Inter_700Bold", fontSize: 11 }}>
              {state.isPremium ? "PRO" : "Upgrade"}
            </Text>
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero / XP card */}
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 22, padding: 20, marginTop: 4 }}
        >
          <Text
            style={{ color: "rgba(255,255,255,0.85)", fontFamily: "Inter_500Medium", fontSize: 13 }}
          >
            {greeting},
          </Text>
          <Text
            style={{
              color: "#fff",
              fontFamily: "Inter_700Bold",
              fontSize: 24,
              marginTop: 2,
              letterSpacing: -0.5,
            }}
          >
            {state.name} 👋
          </Text>

          <View style={{ flexDirection: "row", marginTop: 18, gap: 10 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.14)",
                borderRadius: 16,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                LEVEL
              </Text>
              <Text
                style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 }}
              >
                Lvl {level.level}
              </Text>
              <Text
                style={{
                  color: colors.accent,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {level.name}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.14)",
                borderRadius: 16,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                TOTAL XP
              </Text>
              <Text
                style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 }}
              >
                {state.xp}
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                  marginTop: 2,
                }}
              >
                {level.xpForNext > 0 ? `${level.xpForNext} to next` : "Mastery reached"}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.14)",
                borderRadius: 16,
                padding: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="flame" size={12} color="#FBBF24" />
                <Text
                  style={{
                    color: "rgba(255,255,255,0.7)",
                    fontFamily: "Inter_500Medium",
                    fontSize: 11,
                  }}
                >
                  STREAK
                </Text>
              </View>
              <Text
                style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 }}
              >
                {state.streak}d
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                  marginTop: 2,
                }}
              >
                {state.streak >= 7 ? "On fire" : "Keep going"}
              </Text>
            </View>
          </View>

          <View style={{ marginTop: 18 }}>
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
                Progress to {level.nextName}
              </Text>
              <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 12 }}>
                {Math.round(level.progress * 100)}%
              </Text>
            </View>
            <ProgressBar
              progress={level.progress}
              height={8}
              color={colors.accent}
              trackColor="rgba(255,255,255,0.18)"
            />
          </View>
        </LinearGradient>

        {/* Continue learning */}
        {continueLesson ? (
          <Card
            style={{ marginTop: 16 }}
            onPress={() => { router.push(`/lesson/${continueLesson.lesson.id}`); }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: continueLesson.module.color + "1A",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name={continueLesson.module.icon as keyof typeof Ionicons.glyphMap}
                  size={26}
                  color={continueLesson.module.color}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 11,
                  }}
                >
                  CONTINUE LEARNING
                </Text>
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_700Bold",
                    fontSize: 15,
                    marginTop: 2,
                  }}
                >
                  {continueLesson.lesson.title}
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  {continueLesson.module.title} · {continueLesson.lesson.duration} min
                </Text>
              </View>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: colors.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="play" size={16} color="#fff" />
              </View>
            </View>
          </Card>
        ) : (
          <Card style={{ marginTop: 16, alignItems: "center" }}>
            <Ionicons name="trophy" size={32} color={colors.gold} />
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 16,
                marginTop: 8,
              }}
            >
              All lessons complete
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
              Take a final exam to earn your certificate.
            </Text>
          </Card>
        )}

        {/* Stats */}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
          <StatTile
            icon="checkmark-done"
            label="Lessons done"
            value={`${completedLessonCount}/${totalLessons}`}
            color={colors.primary}
          />
          <StatTile
            icon="ribbon"
            label="Certificates"
            value={state.passedExams.length}
            color={colors.accent}
          />
        </View>

        {/* Daily missions */}
        <View style={{ marginTop: 22 }}>
          <SectionHeading title="Daily missions" />
          {state.missions.map((m) => {
            const done = m.progress >= m.target;
            return (
              <Card key={m.id} style={{ marginBottom: 10, opacity: done ? 0.7 : 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: done ? colors.success + "1F" : colors.secondary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name={done ? "checkmark-circle" : "flash"}
                      size={20}
                      color={done ? colors.success : colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                        textDecorationLine: done ? "line-through" : "none",
                      }}
                    >
                      {m.title}
                    </Text>
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_400Regular",
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {m.description}
                    </Text>
                  </View>
                  <Pill
                    label={`+${m.xp} XP`}
                    color={colors.accentDark}
                    background={colors.accent + "26"}
                    icon="star"
                  />
                </View>
              </Card>
            );
          })}
        </View>

        {/* Market insight */}
        <View style={{ marginTop: 22 }}>
          <SectionHeading
            title="Market pulse"
            action="See signals"
            onAction={() => { router.push("/signals"); }}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {MARKET_CARDS.map((m) => (
              <Card key={m.pair} padding={14} style={{ width: 140 }}>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 11,
                  }}
                >
                  {m.pair}
                </Text>
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_700Bold",
                    fontSize: 18,
                    marginTop: 6,
                  }}
                >
                  {m.price}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 }}>
                  <Ionicons
                    name={m.up ? "trending-up" : "trending-down"}
                    size={12}
                    color={m.up ? colors.success : colors.danger}
                  />
                  <Text
                    style={{
                      color: m.up ? colors.success : colors.danger,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 12,
                    }}
                  >
                    {m.change}
                  </Text>
                </View>
              </Card>
            ))}
          </ScrollView>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 11,
              marginTop: 8,
              fontStyle: "italic",
            }}
          >
            Indicative prices for educational use only.
          </Text>
        </View>

        {/* Quick actions */}
        <View style={{ marginTop: 22, flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="Browse modules"
              icon="school"
              onPress={() => { router.push("/learn"); }}
            />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="Library"
              icon="library"
              variant="outline"
              onPress={() => { router.push("/library"); }}
            />
          </View>
        </View>

        {/* Risk disclaimer */}
        <Card
          style={{
            marginTop: 22,
            backgroundColor: colors.warning + "10",
            borderColor: colors.warning + "40",
          }}
        >
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Ionicons name="warning" size={20} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#7C2D12", fontFamily: "Inter_700Bold", fontSize: 13 }}>
                Risk disclaimer
              </Text>
              <Text
                style={{
                  color: "#7C2D12",
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  marginTop: 4,
                  lineHeight: 17,
                }}
              >
                Forex trading involves substantial risk and is not suitable for every investor. Past
                performance does not guarantee future results. Educational content only.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}
