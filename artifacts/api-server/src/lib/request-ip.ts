import type { Request } from "express";

export function getClientIp(req: Request): string | null {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string") {
    return xff.split(",")[0]?.trim() ?? null;
  }
  if (Array.isArray(xff)) {
    return xff[0] ?? null;
  }
  return req.socket.remoteAddress ?? null;
}
