/**
 * Thin wrapper around expo-local-authentication for the login screen's
 * "quick unlock" feature. Stores a non-sensitive boolean in AsyncStorage
 * indicating that the user opted in; the actual gated material (the JWT)
 * lives in SecureStore (see secure-token-store.ts).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

const BIOMETRIC_FLAG_KEY = "fxacademypro:biometric-enabled:v1";

export type BiometricCapability = {
  hardware: boolean;
  enrolled: boolean;
  types: LocalAuthentication.AuthenticationType[];
  /** User-facing label e.g. "Face ID", "Touch ID", "Fingerprint", "Biometrics". */
  label: string;
};

const NONE_CAPABILITY: BiometricCapability = {
  hardware: false,
  enrolled: false,
  types: [],
  label: "Biometrics",
};

function labelFor(types: LocalAuthentication.AuthenticationType[]): string {
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return Platform.OS === "ios" ? "Face ID" : "Face unlock";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return Platform.OS === "ios" ? "Touch ID" : "Fingerprint";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return "Iris";
  }
  return "Biometrics";
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  if (Platform.OS === "web") return NONE_CAPABILITY;
  try {
    const hardware = await LocalAuthentication.hasHardwareAsync();
    if (!hardware) return NONE_CAPABILITY;
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    return { hardware, enrolled, types, label: labelFor(types) };
  } catch {
    return NONE_CAPABILITY;
  }
}

export type BiometricResult = { ok: true } | { ok: false; reason: string };

export async function authenticateBiometric(promptMessage: string): Promise<BiometricResult> {
  if (Platform.OS === "web") return { ok: false, reason: "unsupported" };
  try {
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
      fallbackLabel: "Use password",
    });
    if (r.success) return { ok: true };
    const error = "error" in r && typeof r.error === "string" ? r.error : "cancelled";
    return { ok: false, reason: error };
  } catch {
    return { ok: false, reason: "error" };
  }
}

export async function getBiometricEnabled(): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(BIOMETRIC_FLAG_KEY);
    return v === "1";
  } catch {
    return false;
  }
}

export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  try {
    if (enabled) await AsyncStorage.setItem(BIOMETRIC_FLAG_KEY, "1");
    else await AsyncStorage.removeItem(BIOMETRIC_FLAG_KEY);
  } catch {
    // ignore
  }
}
