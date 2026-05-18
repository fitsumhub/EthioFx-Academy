import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, Pill, PrimaryButton } from "@/components/ui";
import { PAYMENT_METHODS, PREMIUM_PLANS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function PaymentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { plan: planId } = useLocalSearchParams<{ plan?: string }>();
  const { submitPayment } = useApp();

  const plan = PREMIUM_PLANS.find((p) => p.id === planId) ?? PREMIUM_PLANS[0];
  const [methodId, setMethodId] = useState(PAYMENT_METHODS[0].id);
  const [reference, setReference] = useState("");
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const method = PAYMENT_METHODS.find((m) => m.id === methodId)!;
  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(method.accountNumber.replace(/\s+/g, ""));
    if (Platform.OS === "web") {
      Alert.alert("Copied", "Account number copied to clipboard.");
    } else {
      Alert.alert("Copied", `${method.accountNumber} copied`);
    }
  };

  const handleProof = async () => {
    if (Platform.OS !== "web") {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Allow photo access to upload your payment proof.");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setProofUri(result.assets[0].uri);
    }
  };

  const canSubmit =
    method.id === "chapa" ? reference.length > 3 : reference.length > 3 || !!proofUri;

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      submitPayment({
        method: method.name,
        plan: plan.name,
        amount: plan.price,
        reference,
        proofUri: proofUri ?? undefined,
      });
      setSubmitting(false);
      setSubmitted(true);
    }, 700);
  };

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Payment submitted" showBack />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
          showsVerticalScrollIndicator={false}
        >
          <Card style={{ alignItems: "center", paddingVertical: 28 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: colors.success + "1F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="checkmark" size={38} color={colors.success} />
            </View>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 20,
                marginTop: 16,
              }}
            >
              Request received
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                marginTop: 8,
                textAlign: "center",
                lineHeight: 21,
              }}
            >
              We will confirm your payment within{" "}
              <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary }}>
                5–15 minutes
              </Text>
              . You will receive a notification when Premium is activated.
            </Text>

            <View
              style={{
                width: "100%",
                marginTop: 20,
                padding: 14,
                borderRadius: 14,
                backgroundColor: colors.muted,
                gap: 8,
              }}
            >
              <Row label="Plan" value={`${plan.name} · ${plan.price} ${plan.currency}`} />
              <Row label="Method" value={method.name} />
              {reference ? <Row label="Reference" value={reference} /> : null}
              {proofUri ? <Row label="Proof" value="Uploaded" /> : null}
            </View>
          </Card>

          <View style={{ marginTop: 14, gap: 10 }}>
            <PrimaryButton label="Back to home" icon="home" onPress={() => { router.replace("/"); }} />
            <PrimaryButton
              label="View premium status"
              variant="outline"
              icon="star"
              onPress={() => { router.replace("/premium"); }}
            />
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 11,
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Need help? Contact support@fxacademy.pro or +251 911 234 567.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader
        title="Payment"
        subtitle={`${plan.name} plan · ${plan.price} ${plan.currency}`}
        showBack
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            marginBottom: 12,
          }}
        >
          1 · Choose method
        </Text>
        {PAYMENT_METHODS.map((m) => {
          const active = m.id === methodId;
          return (
            <Pressable
              key={m.id}
              onPress={() => { setMethodId(m.id); }}
              style={({ pressed }) => ({
                marginBottom: 10,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: active ? m.color : colors.border,
                backgroundColor: active ? m.color + "08" : colors.card,
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                opacity: pressed ? 0.92 : 1,
              })}
            >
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
                <Ionicons
                  name={m.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={m.color}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}
                >
                  {m.name}
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  {m.type}
                </Text>
              </View>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  borderWidth: 2,
                  borderColor: active ? m.color : colors.border,
                  backgroundColor: active ? m.color : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {active ? <Ionicons name="checkmark" size={12} color="#fff" /> : null}
              </View>
            </Pressable>
          );
        })}

        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            marginTop: 18,
            marginBottom: 12,
          }}
        >
          2 · Pay {plan.price} {plan.currency}
        </Text>

        <Card>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_500Medium",
              fontSize: 11,
              letterSpacing: 0.5,
            }}
          >
            ACCOUNT NAME
          </Text>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 16,
              marginTop: 4,
            }}
          >
            {method.accountName}
          </Text>

          <View style={{ marginTop: 14 }}>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_500Medium",
                fontSize: 11,
                letterSpacing: 0.5,
              }}
            >
              {method.id === "telebirr"
                ? "MERCHANT NUMBER"
                : method.id === "chapa"
                  ? "GATEWAY"
                  : "ACCOUNT NUMBER"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 4,
              }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: "Inter_700Bold",
                  fontSize: 18,
                  letterSpacing: 0.5,
                }}
              >
                {method.accountNumber}
              </Text>
              {method.id !== "chapa" ? (
                <Pressable
                  onPress={handleCopy}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: colors.secondary,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <Ionicons name="copy" size={12} color={colors.primary} />
                  <Text
                    style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 11 }}
                  >
                    Copy
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={{ marginTop: 16, gap: 10 }}>
            {method.instructions.map((step, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 10 }}>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: method.color + "1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: method.color, fontFamily: "Inter_700Bold", fontSize: 11 }}>
                    {i + 1}
                  </Text>
                </View>
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 13,
                    flex: 1,
                    lineHeight: 19,
                  }}
                >
                  {step}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {method.id !== "chapa" ? (
          <>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 18,
                marginTop: 18,
                marginBottom: 12,
              }}
            >
              3 · Submit proof
            </Text>
            <Card>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                  marginBottom: 8,
                }}
              >
                Transaction ID or reference number
              </Text>
              <TextInput
                value={reference}
                onChangeText={setReference}
                placeholder={method.id === "telebirr" ? "e.g. CGZ123ABC456" : "e.g. FT2604XX9921"}
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="characters"
                style={{
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontFamily: "Inter_500Medium",
                  fontSize: 14,
                  color: colors.foreground,
                  ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
                }}
              />

              <Pressable
                onPress={handleProof}
                style={({ pressed }) => ({
                  marginTop: 12,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: proofUri ? colors.success : colors.border,
                  borderStyle: "dashed",
                  padding: 18,
                  alignItems: "center",
                  backgroundColor: proofUri ? colors.success + "0F" : colors.muted,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Ionicons
                  name={proofUri ? "checkmark-circle" : "cloud-upload"}
                  size={26}
                  color={proofUri ? colors.success : colors.primary}
                />
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_700Bold",
                    fontSize: 14,
                    marginTop: 8,
                  }}
                >
                  {proofUri ? "Proof attached" : "Upload payment proof"}
                </Text>
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    marginTop: 4,
                    textAlign: "center",
                  }}
                >
                  Screenshot or photo of the SMS confirmation
                </Text>
              </Pressable>
            </Card>
          </>
        ) : null}

        <Card
          style={{
            marginTop: 14,
            backgroundColor: colors.accent + "12",
            borderColor: colors.accent + "55",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Ionicons name="time" size={18} color={colors.accentDark} />
            <Text style={{ color: colors.accentDark, fontFamily: "Inter_700Bold", fontSize: 13 }}>
              Confirmed in 5–15 minutes
            </Text>
          </View>
          <Text
            style={{
              color: "#0E5750",
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 6,
              lineHeight: 17,
            }}
          >
            Our team verifies every payment manually for your protection. You will be notified the
            moment Premium activates.
          </Text>
        </Card>

        <View style={{ marginTop: 18 }}>
          <PrimaryButton
            label={
              method.id === "chapa"
                ? `Pay ${plan.price} ${plan.currency} via Chapa`
                : "Submit payment request"
            }
            icon={method.id === "chapa" ? "card" : "paper-plane"}
            disabled={method.id !== "chapa" && !canSubmit}
            loading={submitting}
            onPress={handleSubmit}
          />
        </View>

        <Card
          style={{
            marginTop: 14,
            backgroundColor: colors.muted,
            borderColor: colors.border,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
            <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold", fontSize: 12 }}>
              Trust & safety
            </Text>
          </View>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              lineHeight: 17,
            }}
          >
            Every payment is verified against bank and Telebirr ledgers. We never auto-charge or
            store card data on device.
          </Text>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            <Pill
              label="Manual review"
              icon="people"
              color={colors.primary}
              background={colors.secondary}
            />
            <Pill
              label="Anti-fraud"
              icon="lock-closed"
              color={colors.success}
              background={colors.success + "1F"}
            />
            <Pill
              label="Encrypted"
              icon="key"
              color={colors.accentDark}
              background={colors.accent + "26"}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12 }}>
        {label}
      </Text>
      <Text
        style={{
          color: colors.foreground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 13,
          flexShrink: 1,
          textAlign: "right",
        }}
      >
        {value}
      </Text>
    </View>
  );
}
