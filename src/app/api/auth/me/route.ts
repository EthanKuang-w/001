import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { apiError, apiOk } from "@/server/http";
import { verifySessionToken } from "@/server/auth/session";
import { SESSION_COOKIE } from "@/server/auth/current-user";
import { findUserById } from "@/server/auth/user-repo";

// GET /api/auth/me —— 返回当前登录用户；未登录返回 401（不是访客兜底，前端据此判断是否显示登录态）。
export async function GET() {
  try {
    const token = cookies().get(SESSION_COOKIE)?.value;
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

    const user = await findUserById(session.uid);
    if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });

    return apiOk({ id: user.id, email: user.email, role: user.role });
  } catch (error) {
    return apiError(error);
  }
}
