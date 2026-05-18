import { createHmac, timingSafeEqual } from "node:crypto";

const B64URL = "base64url";

export type JwtPayload = Record<string, unknown>;

function b64urlJson(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString(B64URL);
}

function b64urlParse<T>(segment: string): T | null {
  try {
    const json = Buffer.from(segment, B64URL).toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function signJwtHs256(payload: JwtPayload, secret: string): string {
  const header = b64urlJson({ alg: "HS256", typ: "JWT" });
  const body = b64urlJson(payload);
  const data = `${header}.${body}`;
  const sig = createHmac("sha256", secret).update(data).digest(B64URL);
  return `${data}.${sig}`;
}

export function verifyJwtHs256(token: string, secret: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [h, p, sig] = parts;
  if (!h || !p || !sig) return null;
  const data = `${h}.${p}`;
  const expected = createHmac("sha256", secret).update(data).digest(B64URL);
  try {
    const a = Buffer.from(sig, B64URL);
    const b = Buffer.from(expected, B64URL);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return b64urlParse<JwtPayload>(p);
}
