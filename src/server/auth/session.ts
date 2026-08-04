import { createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@/server/auth/user-repo";

// 会话 token：自签名的 "payload.签名"，避免引入额外的 JWT 依赖。
// payload 是 base64url(JSON({ uid, role, exp }))，签名是 HMAC-SHA256(secret, payload) 的 base64url。
// role 随 token 签发（登录时写入），避免每次请求都查库；改角色需要重新登录才会生效。

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 天

export type SessionPayload = { uid: string; role: UserRole };

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return secret;
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string, role: UserRole): string {
  const payload = base64url(JSON.stringify({ uid: userId, role, exp: Date.now() + SESSION_TTL_MS }));
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid: string;
      role: UserRole;
      exp: number;
    };
    if (typeof data.uid !== "string" || typeof data.exp !== "number") return null;
    if (Date.now() > data.exp) return null;
    return { uid: data.uid, role: data.role === "admin" ? "admin" : "student" };
  } catch {
    return null;
  }
}
