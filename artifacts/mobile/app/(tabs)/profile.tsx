import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PrimaryButton, ProgressBar, SectionHeading, StatTile } from "@/components/ui";
import { BADGES, MODULES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, level, completedLessonCount, totalLessons } = useApp();
  const bottomPad = Platform.OS === "web" ? 100 : insets.bottom + 90;

  const certifiedModules = MODULES.filter((m) => state.passedExams.includes(m.id));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Profile"
        right={
          <Pressable
            onPress={() => { router.push("/settings"); }}
            hitSlop={10}
            style={({ pressed }) => ({
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: colors.secondary,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name="settings-outline" size={18} color={colors.primary} />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity card */}
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 22, padding: 20, alignItems: "center" }}
        >
          <View
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: "rgba(255,255,255,0.18)",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 3,
              borderColor: colors.accent,
            }}
          >
            <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 28 }}>
              {state.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20, marginTop: 12 }}>
            {state.name}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 6,
              backgroundColor: "rgba(255,255,255,0.18)",
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 999,
            }}
          >
            <Ionicons name="star" size={12} color={colors.accent} />
            <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 12 }}>
              Lvl {level.level} · {level.name}
            </Text>
          </View>

          <View style={{ width: "100%", marginTop: 18 }}>
            <ProgressBar
              progress={level.progress}
              height={8}
              color={colors.accent}
              trackColor="rgba(255,255,255,0.22)"
            />
            <Text
              style={{
                color: "rgba(255,255,255,0.85)",
                fontFamily: "Inter_500Medium",
                fontSize: 11,
                marginTop: 6,
                textAlign: "center",
              }}
            >
              {state.xp} XP ·{" "}
              {level.xpForNext > 0 ? `${level.xpForNext} XP to ${level.nextName}` : "Mastery"}
            </Text>
          </View>
        </LinearGradient>

        {/* Stats grid */}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
          <StatTile icon="flame" label="Day streak" value={state.streak} color={colors.warning} />
          <StatTile
            icon="checkmark-done"
            label="Lessons"
            value={`${completedLessonCount}/${totalLessons}`}
            color={colors.primary}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <StatTile
            icon="ribbon"
            label="Certificates"
            value={state.passedExams.length}
            color={colors.accent}
          />
          <StatTile
            icon="medal"
            label="Badges"
            value={state.earnedBadges.length}
            color={colors.gold}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <StatTile
            icon="people"
            label="Referrals"
            value={state.referralCount}
            color={colors.primary}
          />
          <StatTile
            icon="cash"
            label="Referral balance"
            value={state.referralEarnings.toFixed(0)}
            color={colors.success}
          />
        </View>

        {/* Premium card */}
        <Card
          style={{
            marginTop: 16,
            backgroundColor: state.isPremium ? colors.success + "10" : colors.gold + "12",
            borderColor: state.isPremium ? colors.success + "55" : colors.gold + "55",
          }}
          onPress={() => { router.push("/premium"); }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: state.isPremium ? colors.success : colors.gold,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name={state.isPremium ? "checkmark-circle" : "star"}
                size={24}
                color="#fff"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 15 }}>
                {state.isPremium ? "Premium active" : "Upgrade to Premium"}
              </Text>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {state.isPremium
                  ? "All modules, signals and resources unlocked."
                  : "Unlock advanced modules, signals and certificates."}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
          </View>
        </Card>

        {/* Badges */}
        <View style={{ marginTop: 22 }}>
          <SectionHeading title="Badges" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {BADGES.map((b) => {
              const earned = state.earnedBadges.includes(b.id);
              return (
                <View
                  key={b.id}
                  style={{
                    width: "31%",
                    aspectRatio: 1,
                    borderRadius: 16,
                    backgroundColor: earned ? b.color + "1F" : colors.muted,
                    borderWidth: 1,
                    borderColor: earned ? b.color + "55" : colors.border,
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 8,
                  }}
                >
                  <Ionicons
                    name={b.icon as keyof typeof Ionicons.glyphMap}
                    size={26}
                    color={earned ? b.color : colors.mutedForeground}
                  />
                  <Text
                    style={{
                      color: earned ? colors.foreground : colors.mutedForeground,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 11,
                      textAlign: "center",
                      marginTop: 6,
                    }}
                    numberOfLines={2}
                  >
                    {b.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Certificates */}
        <View style={{ marginTop: 22 }}>
          <SectionHeading
            title="Certificates"
            action={certifiedModules.length > 0 ? "View all" : undefined}
            onAction={() => { router.push("/certificates"); }}
          />
          {certifiedModules.length === 0 ? (
            <Card>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: colors.secondary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="ribbon-outline" size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}
                  >
                    No certificates yet
                  </Text>
                  <Text
                    style={{
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                      fontSize: 12,
                      marginTop: 2,
                    }}
                  >
                    Pass a module final exam to earn one.
                  </Text>
                </View>
              </View>
            </Card>
          ) : (
            certifiedModules.map((m) => (
              <Card
                key={m.id}
                style={{ marginBottom: 10 }}
                onPress={() => { router.push("/certificates"); }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: m.color + "1F",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="ribbon" size={22} color={m.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_700Bold",
                        fontSize: 14,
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
                      Certified · {m.level}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
                </View>
              </Card>
            ))
          )}
        </View>

        <View style={{ marginTop: 22 }}>
          <PrimaryButton
            label="Account settings"
            icon="settings"
            variant="outline"
            onPress={() => { router.push("/settings"); }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
