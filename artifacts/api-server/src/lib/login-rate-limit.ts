type Bucket = { fails: number; windowStart: number; lockedUntil: number };

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;
const LOCKOUT_MS = 15 * 60 * 1000;

export function getLoginClientKey(
  req: {
    ip?: string;
    socket?: { remoteAddress?: string };
  },
  username?: string,
): string {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  const u = typeof username === "string" ? username.trim().toLowerCase() : "";
  // Reduce collateral lockouts on shared IPs while still deterring brute force.
  return u.length > 0 ? `${ip}|${u}` : ip;
}

/** Returns null if allowed, or HTTP status + message if blocked. */
export function checkLoginRateLimit(
  key: string,
): { status: number; message: string; retryAfterSec?: number } | null {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) {
    b = { fails: 0, windowStart: now, lockedUntil: 0 };
    buckets.set(key, b);
  }

  if (b.lockedUntil > now) {
    const retrySec = Math.ceil((b.lockedUntil - now) / 1000);
    return {
      status: 429,
      message: `Too many attempts. Try again in ${retrySec}s.`,
      retryAfterSec: retrySec,
    };
  }

  if (now - b.windowStart > WINDOW_MS) {
    b.fails = 0;
    b.windowStart = now;
  }

  return null;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) {
    b = { fails: 0, windowStart: now, lockedUntil: 0 };
    buckets.set(key, b);
  }
  if (now - b.windowStart > WINDOW_MS) {
    b.fails = 0;
    b.windowStart = now;
  }
  b.fails += 1;
  if (b.fails >= MAX_FAILS) {
    b.lockedUntil = now + LOCKOUT_MS;
    b.fails = 0;
    b.windowStart = now;
  }
}

export function recordLoginSuccess(key: string): void {
  buckets.delete(key);
}
