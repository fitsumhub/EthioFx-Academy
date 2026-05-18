import { getApiOrigin } from "@/constants/api-origin";

export type AuthRole = "user" | "admin";

export type AuthUser = {
  id: string;
  username: string;
  role: AuthRole;
};

export type AuthSuccess = {
  ok: true;
  token: string;
  user: AuthUser;
};

export type AuthFailureCode =
  | "invalid_credentials"
  | "rate_limited"
  | "username_taken"
  | "password_too_short"
  | "username_too_short"
  | "invalid_request"
  | "network"
  | "server"
  | "malformed";

export type AuthFailure = {
  ok: false;
  code: AuthFailureCode;
  message: string;
  /** Seconds the client should wait before retrying when code === "rate_limited". */
  retryAfterSec?: number;
};

export type AuthResult = AuthSuccess | AuthFailure;

// Back-compat aliases (other modules may import the old names).
export type SignInSuccess = AuthSuccess;
export type SignInFailure = AuthFailure;
export type SignInResult = AuthResult;

type AuthResponseJson = {
  success?: boolean;
  message?: string;
  code?: string;
  token?: string;
  user?: { id?: string; username?: string; role?: string };
};

function parseJsonSafe(text: string): unknown {
  if (!text || !text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function asAuthFailureCode(raw: unknown, fallback: AuthFailureCode): AuthFailureCode {
  const allowed: AuthFailureCode[] = [
    "invalid_credentials",
    "rate_limited",
    "username_taken",
    "password_too_short",
    "username_too_short",
    "invalid_request",
    "network",
    "server",
    "malformed",
  ];
  return typeof raw === "string" && (allowed as string[]).includes(raw)
    ? (raw as AuthFailureCode)
    : fallback;
}

function readRetryAfterSec(headers: Headers, body: AuthResponseJson): number | undefined {
  const headerVal = headers.get("Retry-After");
  if (headerVal) {
    const n = Number(headerVal);
    if (Number.isFinite(n) && n > 0) return Math.ceil(n);
  }
  const m = typeof body.message === "string" ? /try again in (\d+)s/i.exec(body.message) : null;
  if (m && m[1]) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n > 0) return Math.ceil(n);
  }
  return undefined;
}

async function postAuth(
  path: "/api/auth/login" | "/api/auth/register",
  payload: Record<string, unknown>,
): Promise<AuthResult> {
  const url = `${getApiOrigin()}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ok: false,
      code: "network",
      message: "Cannot reach the server. Check your network and that the API is running.",
    };
  }

  const raw = await response.text();
  const parsed = parseJsonSafe(raw);
  if (parsed === null) {
    return {
      ok: false,
      code: "malformed",
      message: "The server returned an invalid response. Try again.",
    };
  }
  const data = parsed as AuthResponseJson;

  if (!response.ok) {
    if (response.status === 429) {
      const retry = readRetryAfterSec(response.headers, data);
      return {
        ok: false,
        code: "rate_limited",
        message: data.message || "Too many attempts. Please wait and try again.",
        retryAfterSec: retry,
      };
    }
    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        code: "invalid_credentials",
        message: data.message || "Incorrect email or password.",
      };
    }
    if (response.status === 409) {
      return {
        ok: false,
        code: asAuthFailureCode(data.code, "username_taken"),
        message: data.message || "An account with that email already exists.",
      };
    }
    if (response.status === 400) {
      return {
        ok: false,
        code: asAuthFailureCode(data.code, "invalid_request"),
        message: data.message || "Invalid request.",
      };
    }
    return {
      ok: false,
      code: "server",
      message: data.message || "Sign-in failed. Please try again later.",
    };
  }

  const role = data.user?.role;
  const token = data.token;
  const id = data.user?.id;
  if (!data.success || !token || !id || (role !== "user" && role !== "admin")) {
    return {
      ok: false,
      code: "invalid_credentials",
      message: data.message || "Incorrect email or password.",
    };
  }
  return {
    ok: true,
    token,
    user: {
      id,
      username:
        typeof data.user?.username === "string"
          ? data.user.username
          : (payload.username as string),
      role,
    },
  };
}

/** POST /api/auth/login — same endpoint for learners + staff. */
export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const username = email.trim().toLowerCase();
  return postAuth("/api/auth/login", { username, password });
}

/** POST /api/auth/register — creates a learner account and returns a JWT. */
export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  const username = email.trim().toLowerCase();
  return postAuth("/api/auth/register", { username, password });
}

export function isValidEmailFormat(email: string): boolean {
  const t = email.trim();
  if (t.length < 5 || t.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
}

// ---------------------------------------------------------------------------
// Password strength helper (used by the Sign-up form's strength meter)
// ---------------------------------------------------------------------------

export type PasswordStrength = {
  /** 0 = empty, 1 = weak, 2 = fair, 3 = good, 4 = strong */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  /** Color suitable for the meter bar (hex). */
  color: string;
  /** Short, actionable hints to improve the password. */
  hints: string[];
};

const COMMON_PASSWORDS = new Set<string>([
  "password",
  "password1",
  "12345678",
  "123456789",
  "qwerty123",
  "letmein123",
  "admin123",
  "welcome123",
  "passw0rd",
  "iloveyou",
]);

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const pw = password ?? "";
  if (pw.length === 0) {
    return { score: 0, label: "Enter a password", color: "#CBD5E1", hints: [] };
  }

  const hints: string[] = [];
  let raw = 0;

  if (pw.length >= 8) raw += 1;
  else hints.push("Use at least 8 characters");

  if (pw.length >= 12) raw += 1;

  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);

  const classes = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (classes >= 2) raw += 1;
  if (classes >= 3) raw += 1;
  if (classes === 4) raw += 1;

  if (!hasUpper || !hasLower) hints.push("Mix upper and lower case letters");
  if (!hasDigit) hints.push("Add at least one number");
  if (!hasSymbol) hints.push("Add at least one symbol (!@#…)");

  // Penalise common / repetitive passwords.
  const lower = pw.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) {
    raw = Math.min(raw, 1);
    hints.unshift("This password is on a common-passwords list — pick something unique");
  } else if (/^(.)\1+$/.test(pw)) {
    raw = Math.min(raw, 1);
    hints.unshift("Avoid repeating a single character");
  } else if (/^(?:0123|1234|2345|3456|4567|5678|6789|abcd|qwerty)/i.test(lower)) {
    raw = Math.min(raw, 2);
    hints.unshift("Avoid sequential patterns like 1234 or qwerty");
  }

  // Length is gating: passwords below the minimum length cannot rise above
  // "Weak" no matter how many character classes they include.
  let score: 1 | 2 | 3 | 4;
  if (pw.length < 8) {
    score = 1;
  } else {
    score = Math.max(1, Math.min(4, raw)) as 1 | 2 | 3 | 4;
  }

  const meta: Record<1 | 2 | 3 | 4, { label: string; color: string }> = {
    1: { label: "Weak", color: "#DC2626" },
    2: { label: "Fair", color: "#F59E0B" },
    3: { label: "Good", color: "#16A34A" },
    4: { label: "Strong", color: "#0F766E" },
  };

  return { score, label: meta[score].label, color: meta[score].color, hints };
}
