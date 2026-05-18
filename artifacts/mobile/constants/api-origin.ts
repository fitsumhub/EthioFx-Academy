import Constants from "expo-constants";
import { Platform } from "react-native";

const DEFAULT_API_PORT = "8787";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/** Host where Metro is reachable (same LAN as dev machine for Expo Go). */
function packagerHost(): string | undefined {
  const dbg = Constants.expoGoConfig?.debuggerHost;
  if (dbg && dbg.includes(":")) return dbg.split(":")[0]!.trim();

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri && hostUri.includes(":")) return hostUri.split(":")[0].trim();

  const legacy = Constants.manifest as { debuggerHost?: string } | null;
  if (legacy?.debuggerHost?.includes(":")) {
    return legacy.debuggerHost.split(":")[0].trim();
  }

  return undefined;
}

/**
 * Base URL for the sandbox API (no trailing slash).
 * Set EXPO_PUBLIC_API_BASE_URL when the API is not on the default host/port (e.g. http://192.168.1.10:8787).
 */
export function getApiOrigin(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) return stripTrailingSlash(fromEnv);

  const host = packagerHost();
  if (host) return `http://${host}:${DEFAULT_API_PORT}`;

  if (Platform.OS === "android") {
    return `http://10.0.2.2:${DEFAULT_API_PORT}`;
  }

  return `http://localhost:${DEFAULT_API_PORT}`;
}
