import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { signupSchema } from "@/server/validation";
import { findUserByEmail, createUser } from "@/server/auth/user-repo";
import { hashPassword } from "@/server/auth/password";
import { createSessionToken } from "@/server/auth/session";
import { SESSION_COOKIE } from "@/server/auth/current-user";

const THIRTY_DAYS_SEC = 30 * 24 * 60 * 60;

// POST /api/auth/signup  { email, password } —— 注册新用户并直接登录（下发 session cookie）。
export async function POST(request: Request) {
  try {
    const { email, password } = signupSchema.parse(await request.json());

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "该邮箱已被注册" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser(email, passwordHash);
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
