import { apiOk } from "@/server/http";
import { SESSION_COOKIE } from "@/server/auth/current-user";

// POST /api/auth/logout —— 清除 session cookie。
export async function POST() {
  const res = apiOk({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
