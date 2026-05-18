/**
 * Persistent user records (logical "users" table).
 * Stored as JSON for local/dev portability; migrate to SQL when DATABASE_URL is available.
 *
 * Fields: id, username (unique, case-insensitive match), passwordHash (bcrypt), role, status, createdAt
 */
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import bcrypt from "bcryptjs";

import { resolveDemoAccounts } from "./demo-auth-env";

export type AuthRole = "admin" | "user";
export type AuthAccountStatus = "active" | "inactive";

export type AuthUserRecord = {
  id: string;
  username: string;
  passwordHash: string;
  role: AuthRole;
  status: AuthAccountStatus;
  createdAt: string;
};

const BCRYPT_ROUNDS = 12;

function artifactRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
}

function usersFilePath(): string {
  const override = process.env.AUTH_USERS_FILE?.trim();
  if (override) return path.resolve(override);
  return path.join(artifactRoot(), "data", "users.json");
}

function normalizeLoginKey(raw: string): string {
  return raw.trim().toLowerCase();
}

function readAll(): AuthUserRecord[] {
  const p = usersFilePath();
  if (!existsSync(p)) return [];
  try {
    const raw = readFileSync(p, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecord);
  } catch {
    return [];
  }
}

function isValidRecord(row: unknown): row is AuthUserRecord {
  if (!row || typeof row !== "object") return false;
  const r = row as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.username === "string" &&
    typeof r.passwordHash === "string" &&
    (r.role === "admin" || r.role === "user") &&
    (r.status === "active" || r.status === "inactive") &&
    typeof r.createdAt === "string"
  );
}

function writeAll(users: AuthUserRecord[]): void {
  const p = usersFilePath();
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(users, null, 2), "utf8");
}

let initialized = false;

export function ensureAuthUserStoreInitialized(): void {
  if (initialized) return;
  initialized = true;
  mkdirSync(path.dirname(usersFilePath()), { recursive: true });
  seedDemoAccountsIfEmpty();
}

function seedDemoAccountsIfEmpty(): void {
  let users = readAll();
  if (users.length > 0) return;

  const demos = resolveDemoAccounts();
  const now = new Date().toISOString();
  users = demos.map((d) => ({
    id: d.id,
    username: d.login,
    passwordHash: bcrypt.hashSync(d.password, BCRYPT_ROUNDS),
    role: d.role,
    status: "active" as const,
    createdAt: now,
  }));
  writeAll(users);
}

export function findUserByLoginKey(loginKey: string): AuthUserRecord | null {
  ensureAuthUserStoreInitialized();
  const key = normalizeLoginKey(loginKey);
  if (!key) return null;
  return readAll().find((u) => normalizeLoginKey(u.username) === key) ?? null;
}

export function createRegisteredUser(usernameInput: string, password: string): AuthUserRecord {
  ensureAuthUserStoreInitialized();
  const username = String(usernameInput ?? "").trim();
  if (username.length < 3) {
    throw new Error("USERNAME_TOO_SHORT");
  }
  if (password.length < 8) {
    throw new Error("PASSWORD_TOO_SHORT");
  }
  const key = normalizeLoginKey(username);
  const users = readAll();
  if (users.some((u) => normalizeLoginKey(u.username) === key)) {
    throw new Error("USERNAME_TAKEN");
  }
  const row: AuthUserRecord = {
    id: randomUUID(),
    username,
    passwordHash: bcrypt.hashSync(password, BCRYPT_ROUNDS),
    role: "user",
    status: "active",
    createdAt: new Date().toISOString(),
  };
  users.push(row);
  writeAll(users);
  return row;
}

export function verifyUserPassword(user: AuthUserRecord, password: string): boolean {
  return bcrypt.compareSync(password, user.passwordHash);
}
