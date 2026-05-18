/**
 * Secure storage for the auth JWT.
 *
 * Native (iOS/Android): expo-secure-store → Keychain / Android Keystore.
 * Web: AsyncStorage (which persists to localStorage). The SecureStore native
 * APIs are not available on the web target, but we still need a working
 * read/write so the same auth flow can run there.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "fxacademypro_authToken_v1";

const useNative = Platform.OS === "ios" || Platform.OS === "android";

export async function setAuthToken(token: string | null): Promise<void> {
  try {
    if (token == null || token.length === 0) {
      if (useNative) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } else {
        await AsyncStorage.removeItem(TOKEN_KEY);
      }
      return;
    }
    if (useNative) {
      await SecureStore.setItemAsync(TOKEN_KEY, token, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED,
      });
    } else {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // If the secure write fails (rare), the user simply has to sign in again next launch.
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    if (useNative) return (await SecureStore.getItemAsync(TOKEN_KEY)) ?? null;
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearAuthToken(): Promise<void> {
  await setAuthToken(null);
}
