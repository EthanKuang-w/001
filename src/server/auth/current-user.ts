import { cookies } from "next/headers";
import { verifySessionToken } from "@/server/auth/session";
import type { UserRole } from "@/server/auth/user-repo";

export const SESSION_COOKIE = "session";

// 先单用户、不登录的历史访客统一挂在这个 id 下（与旧版 DEFAULT_USER_ID 保持一致，避免丢老数据）。
export const GUEST_USER_ID = "local-user";

// 全站共享的内容（改写素材、句式卡等）挂在这个固定 id 下，跟具体登录用户无关。
export const CONTENT_USER_ID = "__content__";

// 云端 key 里 "content:" 前缀的是全站共享内容，其余按登录用户（或访客）隔离。
export function isContentKey(key: string): boolean {
  return key.startsWith("content:");
}

function getSession(): { uid: string; role: UserRole } | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

// 从请求 cookie 里解析当前登录用户；未登录/token 失效则回落到访客 id。
export function getCurrentUserId(): string {
  return getSession()?.uid ?? GUEST_USER_ID;
}

export function isCurrentUserAdmin(): boolean {
  return getSession()?.role === "admin";
}
