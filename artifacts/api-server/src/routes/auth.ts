import { Router } from "express";
import { z } from "zod";

import { appendAudit } from "../lib/audit-log";
import {
  createRegisteredUser,
  ensureAuthUserStoreInitialized,
  findUserByLoginKey,
  verifyUserPassword,
} from "../lib/auth-user-store";
import { getJwtSecret } from "../lib/demo-auth-env";
import { signJwtHs256 } from "../lib/jwt-hs256";
import {
  checkLoginRateLimit,
  getLoginClientKey,
  recordLoginFailure,
  recordLoginSuccess,
} from "../lib/login-rate-limit";
import { getClientIp } from "../lib/request-ip";

const router = Router();

const ACCESS_TTL_SEC = 60 * 60 * 24; // 24h

const loginSchema = z.object({
  username: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(1024),
});

const registerSchema = z.object({
  username: z.string().trim().min(3).max(254),
  password: z.string().min(8).max(1024),
});

function issueAccessToken(user: { id: string; username: string; role: string }): string {
  const now = Math.floor(Date.now() / 1000);
  return signJwtHs256(
    {
      sub: user.id,
      usr: user.username,
      role: user.role,
      typ: "access",
      iat: now,
      exp: now + ACCESS_TTL_SEC,
    },
    getJwtSecret(),
  );
}

router.post("/login", (req, res) => {
  ensureAuthUserStoreInitialized();

  const parsed = loginSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      code: "invalid_request",
      message: "Username and password are required.",
    });
  }

  const { username, password } = parsed.data;
  const key = getLoginClientKey(req, username);
  const blocked = checkLoginRateLimit(key);
  if (blocked) {
    if (typeof blocked.retryAfterSec === "number") {
      res.setHeader("Retry-After", String(blocked.retryAfterSec));
    }
    return res.status(blocked.status).json({
      success: false,
      code: "rate_limited",
      message: blocked.message,
    });
  }

  const user = findUserByLoginKey(username);

  if (!user || user.status !== "active" || !verifyUserPassword(user, String(password ?? ""))) {
    recordLoginFailure(key);
    appendAudit(`auth.login.failed:${String(username).toLowerCase()}`, getClientIp(req));
    // Keep response generic to avoid user enumeration.
    return res.status(401).json({
      success: false,
      code: "invalid_credentials",
      message: "Invalid email or password.",
    });
  }

  recordLoginSuccess(key);
  appendAudit(`auth.login.success:${String(user.username).toLowerCase()}`, getClientIp(req));

  const token = issueAccessToken({
    id: user.id,
    username: user.username,
    role: user.role,
  });

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      status: user.status,
    },
  });
});

router.post("/register", (req, res) => {
  ensureAuthUserStoreInitialized();

  const parsed = registerSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      code: "invalid_request",
      message: "Username and password are required.",
    });
  }

  const { username, password } = parsed.data;
  try {
    const user = createRegisteredUser(username, password);
    const token = issueAccessToken({
      id: user.id,
      username: user.username,
      role: user.role,
    });
    appendAudit(`auth.register.success:${String(user.username).toLowerCase()}`, getClientIp(req));
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        status: user.status,
      },
    });
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "USERNAME_TAKEN") {
      return res
        .status(409)
        .json({
          success: false,
          code: "username_taken",
          message: "An account with that email already exists.",
        });
    }
    if (code === "PASSWORD_TOO_SHORT") {
      return res.status(400).json({
        success: false,
        code: "password_too_short",
        message: "Password must be at least 8 characters.",
      });
    }
    if (code === "USERNAME_TOO_SHORT") {
      return res.status(400).json({
        success: false,
        code: "username_too_short",
        message: "Username must be at least 3 characters.",
      });
    }
    return res
      .status(400)
      .json({ success: false, code: "registration_failed", message: "Registration could not be completed." });
  }
});

export default router;
