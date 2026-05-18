import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Stack, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Card, PrimaryButton, SectionHeading } from "@/components/ui";
import {
  REFERRAL_INVITER_REWARD_ETB,
  REFERRAL_MIN_PAYOUT_ETB,
  REFERRAL_REFEREE_WELCOME_ETB,
  type ReferralPayoutMethod,
  useApp,
} from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    state,
    setName,
    setLanguage,
    setNotifications,
    setPremium,
    resetProgress,
    applyReferralCode,
    requestWithdrawal,
    logout,
  } = useApp();
  const [nameDraft, setNameDraft] = useState(state.name);
  const [referralDraft, setReferralDraft] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [telebirrNumber, setTelebirrNumber] = useState("");
  const [accountName, setAccountName] = useState(state.name);
  const [payoutMethod, setPayoutMethod] = useState<ReferralPayoutMethod>("telebirr");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");

  const pendingPayoutTotal = useMemo(
    () =>
      state.withdrawalRequests
        .filter((w) => w.status === "pending")
        .reduce((sum, w) => sum + w.amount, 0),
    [state.withdrawalRequests],
  );

  const bottomPad = Platform.OS === "web" ? 60 : insets.bottom + 40;

  const handleSaveName = () => {
    setName(nameDraft.trim() || "Trader");
    Alert.alert("Saved", "Your name has been updated.");
  };

  const handleReset = () => {
    Alert.alert(
      "Reset progress?",
      "This clears your XP, streak, completed lessons and badges. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetProgress();
            Alert.alert("Done", "Your progress has been reset.");
          },
        },
      ],
    );
  };

  const handleApplyReferral = () => {
    const result = applyReferralCode(referralDraft);
    Alert.alert(result.ok ? "Referral applied" : "Referral failed", result.message);
    if (result.ok) setReferralDraft("");
  };

  const handleWithdraw = () => {
    const amount = Number(withdrawAmount);
    const result = requestWithdrawal({
      amount: Number.isFinite(amount) ? amount : 0,
      method: payoutMethod,
      accountName,
      telebirrNumber: payoutMethod === "telebirr" ? telebirrNumber : undefined,
      bankName: payoutMethod === "bank_transfer" ? bankName : undefined,
      bankAccountNumber: payoutMethod === "bank_transfer" ? bankAccountNumber : undefined,
    });
    Alert.alert(result.ok ? "Payout request" : "Could not submit", result.message);
    if (result.ok) {
      setWithdrawAmount("");
      setTelebirrNumber("");
      setBankName("");
      setBankAccountNumber("");
    }
  };

  const handleCopyReferralCode = async () => {
    await Clipboard.setStringAsync(state.referralCode);
    Alert.alert("Copied", "Your referral code was copied to the clipboard.");
  };

  const handleSignOut = () => {
    Alert.alert(
      "Sign out?",
      "You'll need to sign in again to access your courses, library and saved progress on this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/");
          },
        },
      ],
    );
  };

  const handleHelpCenter = () => {
    Alert.alert(
      "Help center",
      `Common help:\n• Premium activation: typically 5–15 minutes after payment review.\n• Referral payouts: reviewed within 1–3 business days.\n• Inviter reward: ${REFERRAL_INVITER_REWARD_ETB} ETB per qualified referral (terms apply).`,
      [
        { text: "Close", style: "cancel" },
        {
          text: "Email support",
          onPress: () =>
            Linking.openURL("mailto:support@fxacademy.pro?subject=FX%20Academy%20Help"),
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Settings" showBack />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeading title="Profile" />
        <Card>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_500Medium",
              fontSize: 12,
              marginBottom: 8,
            }}
          >
            Display name
          </Text>
          <TextInput
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Your name"
            placeholderTextColor={colors.mutedForeground}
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
          <View style={{ marginTop: 12 }}>
            <PrimaryButton label="Save name" icon="save" small onPress={handleSaveName} />
          </View>
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Preferences" />
        <Card padding={0}>
          <Row
            icon="language"
            title="Language"
            value={state.language}
            onPress={() => { setLanguage(state.language === "English" ? "Amharic" : "English"); }}
          />
          <Divider />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              gap: 12,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: colors.secondary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="notifications" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}
              >
                Push notifications
              </Text>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                Daily mission reminders and signals
              </Text>
            </View>
            <Switch
              value={state.notifications}
              onValueChange={setNotifications}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#fff"
            />
          </View>
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Subscription" />
        <Card padding={0}>
          <Row
            icon={state.isPremium ? "star" : "star-outline"}
            iconColor={state.isPremium ? colors.gold : colors.primary}
            title={state.isPremium ? "Premium active" : "Upgrade to Premium"}
            value={state.isPremium ? "Manage" : "Upgrade"}
            onPress={() => { router.push("/premium"); }}
          />
          <Divider />
          <Row
            icon="receipt"
            title="Payment requests"
            value={`${state.paymentRequests.length}`}
            onPress={() =>
              { Alert.alert(
                "Payment requests",
                state.paymentRequests.length === 0
                  ? "No requests yet."
                  : state.paymentRequests
                      .slice(0, 5)
                      .map((r) => `• ${r.method} · ${r.plan} · ${r.status.toUpperCase()}`)
                      .join("\n"),
              ); }
            }
          />
          {state.isPremium ? (
            <>
              <Divider />
              <Row
                icon="log-out"
                title="Cancel premium (demo)"
                onPress={() => { setPremium(false); }}
                destructive
              />
            </>
          ) : null}
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Referral program" />
        <Card>
          <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 15 }}>
            Earn with referrals
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 6,
              lineHeight: 18,
            }}
          >
            Share your code. When someone joins with it and meets program rules, you receive{" "}
            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
              {REFERRAL_INVITER_REWARD_ETB} ETB
            </Text>{" "}
            per qualified referral. New users who enter a valid inviter code receive a{" "}
            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
              {REFERRAL_REFEREE_WELCOME_ETB} ETB
            </Text>{" "}
            welcome credit once per account.
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 11,
              marginTop: 10,
              lineHeight: 16,
            }}
          >
            Payouts are manual verification for compliance. Minimum cash-out:{" "}
            {REFERRAL_MIN_PAYOUT_ETB} ETB. Misuse may void rewards.
          </Text>

          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 11,
              marginTop: 14,
            }}
          >
            YOUR CODE
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 }}>
            <Text
              style={{
                flex: 1,
                color: colors.primary,
                fontFamily: "Inter_700Bold",
                fontSize: 18,
                letterSpacing: 1,
              }}
            >
              {state.referralCode}
            </Text>
            <Pressable
              onPress={handleCopyReferralCode}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: colors.secondary,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="copy-outline" size={16} color={colors.primary} />
              <Text
                style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 12 }}
              >
                Copy
              </Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
            <View
              style={{
                flex: 1,
                minWidth: "45%",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                Qualified referrals
              </Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_700Bold",
                  fontSize: 20,
                  marginTop: 4,
                }}
              >
                {state.referralCount}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                minWidth: "45%",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                Available balance
              </Text>
              <Text
                style={{
                  color: colors.success,
                  fontFamily: "Inter_700Bold",
                  fontSize: 20,
                  marginTop: 4,
                }}
              >
                {state.referralEarnings.toFixed(2)} ETB
              </Text>
            </View>
            <View
              style={{
                width: "100%",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                In review (pending payouts)
              </Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_700Bold",
                  fontSize: 16,
                  marginTop: 4,
                }}
              >
                {pendingPayoutTotal.toFixed(2)} ETB
              </Text>
            </View>
          </View>
          {state.referredByCode ? (
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                marginTop: 12,
              }}
            >
              Inviter code on file:{" "}
              <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                {state.referredByCode}
              </Text>
            </Text>
          ) : null}
        </Card>

        {!state.referredByCode ? (
          <Card style={{ marginTop: 10 }}>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}>
              Have an inviter code?
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              Enter it once to claim your welcome credit ({REFERRAL_REFEREE_WELCOME_ETB} ETB).
            </Text>
            <TextInput
              value={referralDraft}
              onChangeText={setReferralDraft}
              autoCapitalize="characters"
              placeholder="Inviter code"
              placeholderTextColor={colors.mutedForeground}
              style={{
                marginTop: 10,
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
            <View style={{ marginTop: 10 }}>
              <PrimaryButton
                label="Apply inviter code"
                icon="checkmark"
                small
                onPress={handleApplyReferral}
              />
            </View>
          </Card>
        ) : null}

        <Card style={{ marginTop: 10 }}>
          <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}>
            Request referral payout
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 4,
              lineHeight: 18,
            }}
          >
            Choose how you want to receive funds. Use the same details as your Telebirr wallet or
            bank account. Minimum {REFERRAL_MIN_PAYOUT_ETB} ETB.
          </Text>

          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 11,
              marginTop: 14,
            }}
          >
            METHOD
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
            <Pressable
              onPress={() => { setPayoutMethod("telebirr"); }}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: payoutMethod === "telebirr" ? colors.primary : colors.border,
                backgroundColor: payoutMethod === "telebirr" ? colors.secondary : colors.card,
                alignItems: "center",
                opacity: pressed ? 0.92 : 1,
              })}
            >
              <Ionicons
                name="phone-portrait-outline"
                size={20}
                color={payoutMethod === "telebirr" ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={{
                  marginTop: 4,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: colors.foreground,
                }}
              >
                Telebirr
              </Text>
            </Pressable>
            <Pressable
              onPress={() => { setPayoutMethod("bank_transfer"); }}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: payoutMethod === "bank_transfer" ? colors.primary : colors.border,
                backgroundColor: payoutMethod === "bank_transfer" ? colors.secondary : colors.card,
                alignItems: "center",
                opacity: pressed ? 0.92 : 1,
              })}
            >
              <Ionicons
                name="business-outline"
                size={20}
                color={payoutMethod === "bank_transfer" ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={{
                  marginTop: 4,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: colors.foreground,
                }}
              >
                Bank transfer
              </Text>
            </Pressable>
          </View>

          <TextInput
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            keyboardType="decimal-pad"
            placeholder={`Amount (min ${REFERRAL_MIN_PAYOUT_ETB} ETB)`}
            placeholderTextColor={colors.mutedForeground}
            style={{
              marginTop: 14,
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
          <TextInput
            value={accountName}
            onChangeText={setAccountName}
            placeholder="Beneficiary name (as on wallet / bank)"
            placeholderTextColor={colors.mutedForeground}
            style={{
              marginTop: 10,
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
          {payoutMethod === "telebirr" ? (
            <TextInput
              value={telebirrNumber}
              onChangeText={setTelebirrNumber}
              keyboardType="phone-pad"
              placeholder="Telebirr wallet number"
              placeholderTextColor={colors.mutedForeground}
              style={{
                marginTop: 10,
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
          ) : (
            <>
              <TextInput
                value={bankName}
                onChangeText={setBankName}
                placeholder="Bank name"
                placeholderTextColor={colors.mutedForeground}
                style={{
                  marginTop: 10,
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
              <TextInput
                value={bankAccountNumber}
                onChangeText={setBankAccountNumber}
                keyboardType="number-pad"
                placeholder="Bank account number"
                placeholderTextColor={colors.mutedForeground}
                style={{
                  marginTop: 10,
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
            </>
          )}
          <View style={{ marginTop: 12 }}>
            <PrimaryButton label="Submit payout request" icon="cash" onPress={handleWithdraw} />
          </View>
          {state.withdrawalRequests.length > 0 ? (
            <View style={{ marginTop: 14 }}>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 11,
                }}
              >
                RECENT REQUESTS
              </Text>
              {state.withdrawalRequests.slice(0, 5).map((w) => (
                <View
                  key={w.id}
                  style={{
                    marginTop: 8,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 13,
                      }}
                    >
                      {w.amount.toFixed(0)} ETB · {w.method === "telebirr" ? "Telebirr" : "Bank"}
                    </Text>
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_400Regular",
                        fontSize: 11,
                        marginTop: 2,
                      }}
                    >
                      {new Date(w.requestedAt).toLocaleDateString()} · {w.status}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 11,
                      color:
                        w.status === "approved"
                          ? colors.success
                          : w.status === "rejected"
                            ? colors.danger
                            : colors.primary,
                    }}
                  >
                    {w.status.toUpperCase()}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 11,
                marginTop: 10,
              }}
            >
              No payout requests yet.
            </Text>
          )}
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Support" />
        <Card padding={0}>
          <Row icon="help-circle" title="Help center" onPress={handleHelpCenter} />
          <Divider />
          <Row
            icon="mail"
            title="Contact support"
            value="support@fxacademy.pro"
            onPress={() => Linking.openURL("mailto:support@fxacademy.pro")}
          />
          <Divider />
          <Row
            icon="warning"
            title="Risk disclaimer"
            onPress={() =>
              { Alert.alert(
                "Risk disclaimer",
                "Forex trading carries a high level of risk and may not be suitable for every investor. The high degree of leverage can work against you as well as for you. Educational content only — not investment advice.",
              ); }
            }
          />
          <Divider />
          <Row
            icon="document-text"
            title="Privacy & data"
            onPress={() =>
              { Alert.alert(
                "Privacy",
                "All your progress is stored locally on this device. We never sell your data.",
              ); }
            }
          />
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Account" />
        <Card padding={0}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              gap: 12,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.secondary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="person-circle" size={26} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}
                numberOfLines={1}
              >
                {state.user?.username ?? "Signed in"}
              </Text>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {state.user?.role === "admin" ? "Administrator" : "Learner"} · session active
              </Text>
            </View>
          </View>
          <Divider />
          <Row icon="log-out" title="Sign out" onPress={handleSignOut} destructive />
        </Card>

        <View style={{ height: 18 }} />
        <SectionHeading title="Danger zone" />
        <Card>
          <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 14 }}>
            Reset learning progress
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 4,
              lineHeight: 17,
            }}
          >
            Clears your XP, streak, completed lessons and badges. Your subscription status is kept.
          </Text>
          <View style={{ marginTop: 12 }}>
            <PrimaryButton
              label="Reset progress"
              icon="trash"
              variant="danger"
              onPress={handleReset}
            />
          </View>
        </Card>

        <Text
          style={{
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            textAlign: "center",
            marginTop: 22,
          }}
        >
          FX Academy Pro · v1.0
        </Text>
      </ScrollView>
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  onPress,
  destructive,
  iconColor,
}: {
  icon: keyof typeof import("@expo/vector-icons").Ionicons.glyphMap;
  title: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  iconColor?: string;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        gap: 12,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: destructive ? colors.danger + "1F" : colors.secondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons
          name={icon}
          size={18}
          color={destructive ? colors.danger : (iconColor ?? colors.primary)}
        />
      </View>
      <Text
        style={{
          flex: 1,
          color: destructive ? colors.danger : colors.foreground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 14,
        }}
      >
        {title}
      </Text>
      {value ? (
        <Text
          style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}
        >
          {value}
        </Text>
      ) : null}
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

function Divider() {
  const colors = useColors();
  return <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 64 }} />;
}
