
import { getJwtSecret } from "../lib/demo-auth-env";
import { verifyJwtHs256 } from "../lib/jwt-hs256";

import type { Request, Response, NextFunction } from "express";

export type AuthContextUser = {
  id: string;
  role: "user" | "admin";
  username: string;
};

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthContextUser;
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const payload = verifyJwtHs256(token, getJwtSecret());
  if (
    payload &&
    typeof payload.sub === "string" &&
    (payload.role === "user" || payload.role === "admin")
  ) {
    const exp = typeof payload.exp === "number" ? payload.exp : null;
    if (exp != null && Math.floor(Date.now() / 1000) > exp) {
      return res.status(403).json({ success: false, message: "Invalid or expired token" });
    }
    const username =
      typeof payload.usr === "string" && payload.usr.length > 0 ? payload.usr : payload.sub;
    req.user = {
      id: payload.sub,
      role: payload.role,
      username,
    };
    next();
    return;
  }

  const allowDevBypass = process.env.NODE_ENV !== "production";
  if (
    allowDevBypass &&
    (token.startsWith("mock-jwt-token-") || token === "dev-token" || token === "fallback-token")
  ) {
    req.user = {
      id: token.split("-").pop() ?? "dev",
      role: token.includes("admin") ? "admin" : "user",
      username: "dev@localhost",
    };
    next();
    return;
  }

  return res.status(403).json({ success: false, message: "Invalid or expired token" });
};
