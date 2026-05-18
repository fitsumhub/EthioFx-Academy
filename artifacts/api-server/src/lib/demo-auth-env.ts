/**
 * Sandbox-only credentials. Override via environment variables in any shared environment;
 * if you change defaults, update the matching hints in mobile + admin-dashboard.
 */
import { timingSafeEqual } from "node:crypto";

export const DEMO_AUTH_DEFAULTS = {
  jwtSecret: "fx-academy-demo-jwt-secret-minimum-32-characters-local-only",
  traderLogin: "demo.trader@fx-academy.local",
  traderPassword: "Trader.Demo.2026.Fx.Academy",
  adminLogin: "admin",
  adminPassword: "admin",
} as const;

export function getJwtSecret(): string {
  const fromEnv = process.env.DEMO_JWT_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  if (fromEnv && fromEnv.length > 0) {
    console.warn(
      "[demo-auth] DEMO_JWT_SECRET is shorter than 32 characters; using bundled demo secret for development.",
    );
  }
  return DEMO_AUTH_DEFAULTS.jwtSecret;
}

export type DemoAccountRole = "user" | "admin";

export type ResolvedDemoAccount = {
  id: string;
  login: string;
  password: string;
  role: DemoAccountRole;
};

function normalizeLogin(raw: unknown): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase();
}

function safeEq(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function resolveDemoAccounts(): ResolvedDemoAccount[] {
  const traderLogin = (
    process.env.DEMO_USER_LOGIN?.trim() || DEMO_AUTH_DEFAULTS.traderLogin
  ).toLowerCase();
  const traderPassword = process.env.DEMO_USER_PASSWORD ?? DEMO_AUTH_DEFAULTS.traderPassword;
  const adminLogin = (
    process.env.DEMO_ADMIN_LOGIN?.trim() || DEMO_AUTH_DEFAULTS.adminLogin
  ).toLowerCase();
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD ?? DEMO_AUTH_DEFAULTS.adminPassword;

  return [
    { id: "demo-user", login: traderLogin, password: traderPassword, role: "user" },
    { id: "demo-admin", login: adminLogin, password: adminPassword, role: "admin" },
  ];
}

export function matchDemoAccount(
  usernameInput: unknown,
  passwordInput: unknown,
): ResolvedDemoAccount | null {
  const login = normalizeLogin(usernameInput);
  const password = String(passwordInput ?? "");
  if (!login || !password) return null;

  for (const acc of resolveDemoAccounts()) {
    if (!safeEq(login, acc.login)) continue;
    if (!safeEq(password, acc.password)) continue;
    return acc;
  }
  return null;
}
