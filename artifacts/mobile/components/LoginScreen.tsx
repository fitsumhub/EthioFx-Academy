import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SANDBOX_TRADER } from "@/constants/sandbox-login";
import { useApp } from "@/contexts/AppContext";
import {
  evaluatePasswordStrength,
  isValidEmailFormat,
  signInWithEmail,
  signUpWithEmail,
  type AuthFailure,
  type AuthResult,
  type AuthUser,
} from "@/lib/auth-client";
import {
  authenticateBiometric,
  getBiometricCapability,
  getBiometricEnabled,
  setBiometricEnabled,
  type BiometricCapability,
} from "@/lib/biometric-auth";
import { getAuthToken } from "@/lib/secure-token-store";

const { height } = Dimensions.get("window");

const REMEMBERED_EMAIL_KEY = "fxacademypro:login-email:v1";

type Mode = "signin" | "signup";

type RateLimitState = {
  message: string;
  expiresAt: number;
} | null;

function readJwtExp(token: string): number | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  const payload = parts[1] ?? "";
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    if (!globalThis.atob) return null;
    const json = globalThis.atob(base64 + pad);
    const parsed = JSON.parse(json) as {
      exp?: unknown;
      sub?: unknown;
      usr?: unknown;
      role?: unknown;
    };
    return typeof parsed.exp === "number" ? parsed.exp : null;
  } catch {
    return null;
  }
}

function readJwtUser(token: string): AuthUser | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  const payload = parts[1] ?? "";
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    if (!globalThis.atob) return null;
    const json = globalThis.atob(base64 + pad);
    const parsed = JSON.parse(json) as {
      sub?: unknown;
      usr?: unknown;
      role?: unknown;
    };
    if (
      typeof parsed.sub === "string" &&
      typeof parsed.usr === "string" &&
      (parsed.role === "user" || parsed.role === "admin")
    ) {
      return { id: parsed.sub, username: parsed.usr, role: parsed.role };
    }
    return null;
  } catch {
    return null;
  }
}

export function LoginScreen() {
  const { login } = useApp();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [rateLimit, setRateLimit] = useState<RateLimitState>(null);
  const [rateLimitRemaining, setRateLimitRemaining] = useState(0);
  const [biometric, setBiometric] = useState<BiometricCapability | null>(null);
  const [biometricEnabledFlag, setBiometricEnabledFlag] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const rateLimitTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const isSignup = mode === "signup";

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(REMEMBERED_EMAIL_KEY);
        if (saved?.trim()) setEmail(saved.trim());
      } catch {
        /* ignore */
      }
    })();
  }, []);

  // Probe biometric capability + opt-in flag once on mount, plus check that
  // there's a usable (non-expired) token in SecureStore — otherwise quick
  // unlock can't actually log the user in.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cap = await getBiometricCapability();
      const flag = await getBiometricEnabled();
      const stored = await getAuthToken();
      const tokenUsable = (() => {
        if (!stored) return false;
        const exp = readJwtExp(stored);
        if (!exp) return false;
        return Math.floor(Date.now() / 1000) < exp;
      })();
      if (cancelled) return;
      setBiometric(cap);
      setBiometricEnabledFlag(flag && cap.hardware && cap.enrolled && tokenUsable);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Rate-limit countdown ticker.
  useEffect(() => {
    if (!rateLimit) {
      if (rateLimitTimer.current) {
        clearInterval(rateLimitTimer.current);
        rateLimitTimer.current = null;
      }
      setRateLimitRemaining(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((rateLimit.expiresAt - Date.now()) / 1000));
      setRateLimitRemaining(remaining);
      if (remaining <= 0) {
        if (rateLimitTimer.current) {
          clearInterval(rateLimitTimer.current);
          rateLimitTimer.current = null;
        }
        setRateLimit(null);
      }
    };
    tick();
    rateLimitTimer.current = setInterval(tick, 1000);
    return () => {
      if (rateLimitTimer.current) {
        clearInterval(rateLimitTimer.current);
        rateLimitTimer.current = null;
      }
    };
  }, [rateLimit]);

  const demoHint = SANDBOX_TRADER;

  const applyDemoCredentials = useCallback(() => {
    setEmail(SANDBOX_TRADER.email);
    setPassword(SANDBOX_TRADER.password);
    setError("");
  }, []);

  const switchMode = useCallback(
    (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      setError("");
      setConfirmPassword("");
    },
    [mode],
  );

  const canSubmit = useMemo(() => {
    if (rateLimit) return false;
    if (loading) return false;
    if (!isValidEmailFormat(email)) return false;
    if (password.trim().length === 0) return false;
    if (isSignup) {
      if (password.length < 8) return false;
      if (password !== confirmPassword) return false;
    }
    return true;
  }, [rateLimit, loading, email, password, confirmPassword, isSignup]);

  const handleForgotPassword = () => {
    Alert.alert(
      "Password help",
      "This sandbox uses fixed demo accounts from the API server. Reset is not available in-app — update DEMO_USER_PASSWORD / DEMO_ADMIN_PASSWORD in api-server environment, or ask your team for production access.",
      [{ text: "OK" }],
    );
  };

  const finishSignIn = useCallback(
    async (result: Extract<AuthResult, { ok: true }>) => {
      if (rememberMe) {
        await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim().toLowerCase()).catch(
          () => {},
        );
      } else {
        await AsyncStorage.removeItem(REMEMBERED_EMAIL_KEY).catch(() => {});
      }

      // If biometric hardware is available and the user hasn't opted in yet,
      // offer to enable quick unlock for next time.
      const cap = biometric ?? (await getBiometricCapability());
      if (cap.hardware && cap.enrolled && !(await getBiometricEnabled())) {
        Alert.alert(
          `Enable ${cap.label}?`,
          `Use ${cap.label} to unlock the app on this device next time.`,
          [
            {
              text: "Not now",
              style: "cancel",
              onPress: () => {
                login(result.user, result.token);
              },
            },
            {
              text: "Enable",
              onPress: async () => {
                await setBiometricEnabled(true);
                login(result.user, result.token);
              },
            },
          ],
        );
        return;
      }

      login(result.user, result.token);
    },
    [biometric, email, login, rememberMe],
  );

  const handleAuthFailure = useCallback((failure: AuthFailure) => {
    setError(failure.message);
    if (failure.code === "rate_limited" && failure.retryAfterSec) {
      setRateLimit({
        message: failure.message,
        expiresAt: Date.now() + failure.retryAfterSec * 1000,
      });
    }
  }, []);

  const handleSignIn = async () => {
    setError("");
    if (!isValidEmailFormat(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password.trim()) {
      setError("Enter your password.");
      return;
    }
    setLoading(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.ok) {
        handleAuthFailure(result);
        return;
      }
      await finishSignIn(result);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setError("");
    if (!isValidEmailFormat(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (strength.score < 2) {
      setError("Pick a stronger password — it's too easy to guess.");
      return;
    }
    setLoading(true);
    try {
      const result = await signUpWithEmail(email, password);
      if (!result.ok) {
        handleAuthFailure(result);
        return;
      }
      await finishSignIn(result);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = isSignup ? handleSignUp : handleSignIn;

  const handleBiometricUnlock = async () => {
    if (!biometric || biometricBusy) return;
    setBiometricBusy(true);
    setError("");
    try {
      const stored = await getAuthToken();
      if (!stored) {
        setError("Quick unlock isn't set up on this device. Sign in with your password.");
        await setBiometricEnabled(false);
        setBiometricEnabledFlag(false);
        return;
      }
      const exp = readJwtExp(stored);
      const now = Math.floor(Date.now() / 1000);
      if (!exp || now >= exp) {
        setError("Your saved session has expired. Sign in with your password.");
        await setBiometricEnabled(false);
        setBiometricEnabledFlag(false);
        return;
      }
      const auth = await authenticateBiometric(`Unlock FX Academy with ${biometric.label}`);
      if (!auth.ok) {
        if (auth.reason !== "user_cancel" && auth.reason !== "cancelled") {
          setError("Biometric authentication failed. Try your password instead.");
        }
        return;
      }
      const user = readJwtUser(stored);
      if (!user) {
        setError("Saved session is unreadable. Sign in with your password.");
        return;
      }
      login(user, stored);
    } finally {
      setBiometricBusy(false);
    }
  };

  const showBiometricButton = !!biometric && biometric.hardware && biometric.enrolled && biometricEnabledFlag;
  const submitBlocked = !canSubmit;
  const countdownActive = rateLimit !== null && rateLimitRemaining > 0;

  return (
    <LinearGradient colors={["#E8F4FC", "#F8FAFC", "#FFFFFF"]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Ionicons name="shield-checkmark" size={30} color="#1D4ED8" />
            </View>
            <Text style={styles.title}>{isSignup ? "Create your account" : "Sign in"}</Text>
            <Text style={styles.subtitle}>
              {isSignup
                ? "Set up an FX Academy learner account. Your password is stored only as a bcrypt hash on the server."
                : "Institutional access — choose your account type, then enter the email and password issued to you."}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.tabs}>
              <TouchableOpacity
                accessibilityRole="tab"
                accessibilityState={{ selected: !isSignup }}
                onPress={() => switchMode("signin")}
                style={[styles.tab, !isSignup && styles.tabActive]}
              >
                <Text style={[styles.tabText, !isSignup && styles.tabTextActive]}>Sign in</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="tab"
                accessibilityState={{ selected: isSignup }}
                onPress={() => switchMode("signup")}
                style={[styles.tab, isSignup && styles.tabActive]}
              >
                <Text style={[styles.tabText, isSignup && styles.tabTextActive]}>
                  Create account
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.roleHint}>
              {isSignup
                ? "Use a real email so you can recover access. Passwords need at least 8 characters."
                : "Sign in to access your courses, progress, and library."}
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>Work email</Text>
              <TextInput
                accessibilityLabel="Work email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                onChangeText={(t) => {
                  setEmail(t);
                  if (error) setError("");
                }}
                placeholder={demoHint.email}
                placeholderTextColor="#94A3B8"
                style={styles.input}
                textContentType="username"
                value={email}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  accessibilityLabel="Password"
                  autoCapitalize="none"
                  autoComplete={isSignup ? "new-password" : "password"}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (error) setError("");
                  }}
                  placeholder={isSignup ? "At least 8 characters" : "Enter password"}
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  style={[styles.input, styles.inputFlex]}
                  textContentType={isSignup ? "newPassword" : "password"}
                  value={password}
                />
                <TouchableOpacity
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  onPress={() => {
                    setShowPassword(!showPassword);
                  }}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>

              {isSignup && password.length > 0 ? (
                <View style={styles.strengthBlock}>
                  <View style={styles.strengthBar}>
                    {[1, 2, 3, 4].map((seg) => (
                      <View
                        key={seg}
                        style={[
                          styles.strengthSegment,
                          {
                            backgroundColor:
                              seg <= strength.score ? strength.color : "#E2E8F0",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <View style={styles.strengthMeta}>
                    <Text style={[styles.strengthLabel, { color: strength.color }]}>
                      {strength.label}
                    </Text>
                    {strength.hints.length > 0 ? (
                      <Text style={styles.strengthHint} numberOfLines={2}>
                        {strength.hints[0]}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ) : null}
            </View>

            {isSignup ? (
              <View style={styles.field}>
                <Text style={styles.label}>Confirm password</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    accessibilityLabel="Confirm password"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    onChangeText={(t) => {
                      setConfirmPassword(t);
                      if (error) setError("");
                    }}
                    placeholder="Re-enter your password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirmPassword}
                    style={[styles.input, styles.inputFlex]}
                    textContentType="newPassword"
                    value={confirmPassword}
                  />
                  <TouchableOpacity
                    accessibilityLabel={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    onPress={() => {
                      setShowConfirmPassword(!showConfirmPassword);
                    }}
                    style={styles.eyeBtn}
                  >
                    <Ionicons
                      name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
                {confirmPassword.length > 0 && password !== confirmPassword ? (
                  <Text style={styles.fieldHelpError}>Passwords don't match yet.</Text>
                ) : null}
              </View>
            ) : null}

            {!isSignup ? (
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: rememberMe }}
                  onPress={() => {
                    setRememberMe(!rememberMe);
                  }}
                  style={styles.rememberRow}
                >
                  <View style={[styles.checkbox, rememberMe && styles.checkboxOn]}>
                    {rememberMe ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                  </View>
                  <Text style={styles.rememberLabel}>Remember email on this device</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={styles.link}>Need help?</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {countdownActive ? (
              <View style={styles.rateLimitBanner}>
                <Ionicons name="time-outline" size={18} color="#92400E" />
                <Text style={styles.rateLimitText}>
                  Too many attempts. Try again in {rateLimitRemaining}s.
                </Text>
              </View>
            ) : error ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#B91C1C" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              disabled={submitBlocked}
              onPress={handleSubmit}
              style={[styles.primaryBtn, submitBlocked && styles.primaryBtnDisabled]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {isSignup
                    ? "Create account"
                    : countdownActive
                      ? `Wait ${rateLimitRemaining}s…`
                      : "Continue securely"}
                </Text>
              )}
            </TouchableOpacity>

            {showBiometricButton ? (
              <TouchableOpacity
                accessibilityRole="button"
                disabled={biometricBusy || countdownActive}
                onPress={handleBiometricUnlock}
                style={[
                  styles.biometricBtn,
                  (biometricBusy || countdownActive) && styles.biometricBtnDisabled,
                ]}
              >
                <Ionicons
                  name={
                    biometric?.label === "Face ID" || biometric?.label === "Face unlock"
                      ? "scan-outline"
                      : "finger-print-outline"
                  }
                  size={20}
                  color="#1D4ED8"
                />
                <Text style={styles.biometricBtnText}>
                  {biometricBusy ? "Verifying…" : `Unlock with ${biometric?.label ?? "biometrics"}`}
                </Text>
              </TouchableOpacity>
            ) : null}

            {!isSignup ? (
              <View style={styles.demoRow}>
                <Text style={styles.demoCaption}>Local / QA demo</Text>
                <TouchableOpacity onPress={applyDemoCredentials} style={styles.demoBtn}>
                  <Ionicons name="flask-outline" size={16} color="#1D4ED8" />
                  <Text style={styles.demoBtnText}>Fill demo</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          <Text style={styles.footer}>
            Secured with JWT sessions from your API. Token is stored in the device Keychain /
            Android Keystore — never in plaintext.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: height * 0.06,
    paddingBottom: 36,
  },
  header: { alignItems: "center", marginBottom: 22 },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#0F172A",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    maxWidth: 340,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#64748B",
  },
  tabTextActive: { color: "#0F172A" },
  roleHint: {
    marginBottom: 18,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#64748B",
    lineHeight: 19,
  },
  field: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#334155",
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#0F172A",
    backgroundColor: "#FAFAFA",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    backgroundColor: "#FAFAFA",
  },
  inputFlex: { flex: 1, borderWidth: 0, backgroundColor: "transparent" },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 12 },
  strengthBlock: { marginTop: 10 },
  strengthBar: {
    flexDirection: "row",
    gap: 6,
    height: 6,
    marginBottom: 6,
  },
  strengthSegment: {
    flex: 1,
    borderRadius: 3,
  },
  strengthMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  strengthLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  strengthHint: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#64748B",
    textAlign: "right",
  },
  fieldHelpError: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#B91C1C",
  },
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 14,
  },
  rememberRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  rememberLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#64748B",
    flexShrink: 1,
  },
  link: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1D4ED8" },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#991B1B",
    lineHeight: 19,
  },
  rateLimitBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  rateLimitText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#92400E",
    lineHeight: 19,
  },
  primaryBtn: {
    height: 52,
    backgroundColor: "#1D4ED8",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: { backgroundColor: "#93C5FD", opacity: 0.85 },
  primaryBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  biometricBtn: {
    marginTop: 12,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EFF6FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  biometricBtnDisabled: { opacity: 0.6 },
  biometricBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#1D4ED8",
  },
  demoRow: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  demoCaption: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#94A3B8" },
  demoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  demoBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1D4ED8" },
  footer: {
    marginTop: 22,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8,
  },
});
