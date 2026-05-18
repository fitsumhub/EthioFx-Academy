import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PremiumLockBadge, Pill, PrimaryButton } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

import type { Signal } from "@/constants/data";

const FILTERS: ("All" | "Active" | "Closed")[] = ["All", "Active", "Closed"];

export default function SignalsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, bumpMission } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const filtered = state.signals.filter((s) =>
    filter === "All" ? true : filter === "Active" ? s.status === "active" : s.status !== "active",
  );

  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / (1000 * 60);
    if (diff < 60) return `${Math.max(1, Math.round(diff))}m ago`;
    if (diff < 60 * 24) return `${Math.round(diff / 60)}h ago`;
    return `${Math.round(diff / (60 * 24))}d ago`;
  };

  const handleOpen = (signal: Signal) => {
    if (signal.isPremium && !state.isPremium) {
      Alert.alert("Premium signal", "Upgrade to Premium to view full premium signals.");
      return;
    }
    bumpMission("read_signal");
    Alert.alert(
      `${signal.pair} · ${signal.direction}`,
      `Entry: ${signal.entry}\nTake profit: ${signal.takeProfit}\nStop loss: ${signal.stopLoss}\n\nRationale:\n${signal.rationale}\n\nEducational use only. Not financial advice.`,
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Forex Signals" subtitle="Educational use only" showBack />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Card
          style={{
            backgroundColor: colors.warning + "10",
            borderColor: colors.warning + "40",
          }}
        >
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Ionicons name="warning" size={20} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#7C2D12", fontFamily: "Inter_700Bold", fontSize: 13 }}>
                Educational signals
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
                These setups are study material, not investment advice. Always apply your own risk
                management.
              </Text>
            </View>
          </View>
        </Card>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingVertical: 14 }}
        >
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <Pressable
                key={f}
                onPress={() => { setFilter(f); }}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                  backgroundColor: active ? colors.primary : colors.card,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text
                  style={{
                    color: active ? "#fff" : colors.foreground,
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                  }}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filtered.map((s) => {
          const isBuy = s.direction === "BUY";
          const dirColor = isBuy ? colors.success : colors.danger;
          const locked = s.isPremium && !state.isPremium;
          const statusLabel =
            s.status === "tp_hit"
              ? "TP HIT"
              : s.status === "sl_hit"
                ? "SL HIT"
                : s.status === "closed"
                  ? "CLOSED"
                  : "ACTIVE";
          const statusColor =
            s.status === "tp_hit"
              ? colors.success
              : s.status === "sl_hit"
                ? colors.danger
                : s.status === "active"
                  ? colors.accent
                  : colors.mutedForeground;

          return (
            <Card key={s.id} style={{ marginBottom: 12 }} onPress={() => { handleOpen(s); }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: dirColor + "1F",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name={isBuy ? "arrow-up" : "arrow-down"} size={22} color={dirColor} />
                  </View>
                  <View>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_700Bold",
                        fontSize: 16,
                        letterSpacing: -0.2,
                      }}
                    >
                      {s.pair}
                    </Text>
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_500Medium",
                        fontSize: 11,
                        marginTop: 2,
                      }}
                    >
                      {s.timeframe} · {formatTime(s.postedAt)}
                    </Text>
                  </View>
                </View>
                <View style={{ alignItems: "flex-end", gap: 6 }}>
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 999,
                      backgroundColor: dirColor,
                    }}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontFamily: "Inter_700Bold",
                        fontSize: 11,
                        letterSpacing: 0.5,
                      }}
                    >
                      {s.direction}
                    </Text>
                  </View>
                  {locked ? <PremiumLockBadge small /> : null}
                </View>
              </View>

              <View style={{ flexDirection: "row", marginTop: 14, gap: 8 }}>
                <SignalStat
                  label="Entry"
                  value={s.entry}
                  color={colors.foreground}
                  locked={locked}
                />
                <SignalStat
                  label="Take profit"
                  value={s.takeProfit}
                  color={colors.success}
                  locked={locked}
                />
                <SignalStat
                  label="Stop loss"
                  value={s.stopLoss}
                  color={colors.danger}
                  locked={locked}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 14,
                }}
              >
                <Pill
                  label={statusLabel}
                  color={statusColor}
                  background={statusColor + "1F"}
                  icon="ellipse"
                />
                <Text
                  style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 12 }}
                >
                  {locked ? "Unlock with Premium" : "View rationale →"}
                </Text>
              </View>
            </Card>
          );
        })}

        {!state.isPremium ? (
          <View style={{ marginTop: 8 }}>
            <PrimaryButton
              label="Unlock all premium signals"
              icon="star"
              onPress={() => { router.push("/premium"); }}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function SignalStat({
  label,
  value,
  color,
  locked,
}: {
  label: string;
  value: number;
  color: string;
  locked: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        padding: 10,
        borderRadius: 12,
        backgroundColor: colors.muted,
      }}
    >
      <Text
        style={{
          color: colors.mutedForeground,
          fontFamily: "Inter_500Medium",
          fontSize: 10,
          letterSpacing: 0.5,
        }}
      >
        {label.toUpperCase()}
      </Text>
      <Text style={{ color, fontFamily: "Inter_700Bold", fontSize: 14, marginTop: 4 }}>
        {locked ? "•••" : value.toFixed(value < 10 ? 4 : 2)}
      </Text>
    </View>
  );
}
