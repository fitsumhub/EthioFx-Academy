import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PrimaryButton } from "@/components/ui";
import { PREMIUM_BENEFITS, PREMIUM_PLANS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function PremiumScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { state, setPremium } = useApp();
  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;
  const plan = PREMIUM_PLANS[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Premium" showBack />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#1E3A8A", "#3B5BDB", "#4ECDC4"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 22 }}
        >
          <View
            style={{
              alignSelf: "flex-start",
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "rgba(255,255,255,0.18)",
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 999,
            }}
          >
            <Ionicons name="star" size={12} color={colors.gold} />
            <Text
              style={{
                color: "#fff",
                fontFamily: "Inter_700Bold",
                fontSize: 11,
                letterSpacing: 0.5,
              }}
            >
              FX ACADEMY PRO PREMIUM
            </Text>
          </View>
          <Text
            style={{
              color: "#fff",
              fontFamily: "Inter_700Bold",
              fontSize: 26,
              marginTop: 14,
              letterSpacing: -0.5,
              lineHeight: 32,
            }}
          >
            One payment. Lifetime access.
          </Text>
          <Text
            style={{
              color: "rgba(255,255,255,0.9)",
              fontFamily: "Inter_400Regular",
              fontSize: 14,
              marginTop: 8,
              lineHeight: 21,
            }}
          >
            Pay 1,000 ETB once and own the entire FX Academy Pro curriculum forever — no
            subscriptions, no renewals, no surprises.
          </Text>

          <View
            style={{
              marginTop: 18,
              backgroundColor: "rgba(255,255,255,0.14)",
              borderRadius: 18,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text
                style={{
                  color: "rgba(255,255,255,0.8)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                  letterSpacing: 0.5,
                }}
              >
                ONE-TIME PAYMENT
              </Text>
              <Text
                style={{
                  color: "#fff",
                  fontFamily: "Inter_700Bold",
                  fontSize: 32,
                  marginTop: 4,
                  letterSpacing: -1,
                }}
              >
                1,000 <Text style={{ fontSize: 18 }}>ETB</Text>
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {plan.saveLabel}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: colors.gold,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  color: "#1E1B14",
                  fontFamily: "Inter_700Bold",
                  fontSize: 11,
                  letterSpacing: 0.5,
                }}
              >
                LIFETIME
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginTop: 22 }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 18,
              marginBottom: 12,
            }}
          >
            What you unlock
          </Text>
          {PREMIUM_BENEFITS.map((b) => (
            <Card key={b.title} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: colors.accent + "26",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name={b.icon as keyof typeof Ionicons.glyphMap}
                    size={22}
                    color={colors.accentDark}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}
                  >
                    {b.title}
                  </Text>
                  <Text
                    style={{
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                      fontSize: 12,
                      marginTop: 2,
                      lineHeight: 17,
                    }}
                  >
                    {b.desc}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>

        {state.isPremium ? (
          <Card
            style={{
              marginTop: 12,
              backgroundColor: colors.success + "10",
              borderColor: colors.success + "55",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}
                >
                  Lifetime Premium active
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  All modules, signals and resources unlocked — forever.
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <PrimaryButton
                label="Manage premium"
                variant="outline"
                icon="settings"
                onPress={() => { setPremium(false); }}
              />
            </View>
          </Card>
        ) : (
          <View style={{ marginTop: 12 }}>
            <PrimaryButton
              label={`Continue · 1,000 ETB`}
              icon="arrow-forward"
              onPress={() => { router.push({ pathname: "/payment", params: { plan: plan.id } }); }}
            />
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 11,
                textAlign: "center",
                marginTop: 10,
                lineHeight: 16,
              }}
            >
              Pay once via CBE, Telebirr or Chapa. Premium activates after our team verifies your
              payment. Educational content only — Forex trading involves substantial risk.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
