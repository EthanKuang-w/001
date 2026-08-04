import { cookies } from "next/headers";
import { verifySessionToken } from "@/server/auth/session";

export const SESSION_COOKIE = "session";

// 先单用户、不登录的历史访客统一挂在这个 id 下（与旧版 DEFAULT_USER_ID 保持一致，避免丢老数据）。
export const GUEST_USER_ID = "local-user";

// 从请求 cookie 里解析当前登录用户；未登录/token 失效则回落到访客 id。
export function getCurrentUserId(): string {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const uid = verifySessionToken(token);
  return uid ?? GUEST_USER_ID;
}
