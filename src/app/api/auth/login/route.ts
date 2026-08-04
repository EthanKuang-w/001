import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { loginSchema } from "@/server/validation";
import { findUserByEmail } from "@/server/auth/user-repo";
import { verifyPassword } from "@/server/auth/password";
import { createSessionToken } from "@/server/auth/session";
import { SESSION_COOKIE } from "@/server/auth/current-user";

const THIRTY_DAYS_SEC = 30 * 24 * 60 * 60;

// POST /api/auth/login  { email, password } —— 校验密码并下发 session cookie。
export async function POST(request: Request) {
  try {
    const { email, password } = loginSchema.parse(await request.json());

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: "邮箱或密码不正确" }, { status: 401 });
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "邮箱或密码不正确" }, { status: 401 });
    }

    const token = createSessionToken(user.id, user.role);
    const res = apiOk({ id: user.id, email: user.email, role: user.role });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: THIRTY_DAYS_SEC,
    });
    return res;
  } catch (error) {
    return apiError(error);
  }
}
