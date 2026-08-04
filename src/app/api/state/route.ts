import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { readState, writeState } from "@/server/state/state-service";
import { stateWriteSchema } from "@/server/validation";
import { CONTENT_USER_ID, getCurrentUserId, isContentKey, isCurrentUserAdmin } from "@/server/auth/current-user";

// GET /api/state?key=...  —— "content:" 前缀是全站共享内容，任何人可读；
// 其余按当前登录用户（未登录则访客）隔离。无记录返回 404 让客户端回落本地。
export async function GET(request: Request) {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!key) return NextResponse.json({ error: "Missing key" }, { status: 400 });
    const userId = isContentKey(key) ? CONTENT_USER_ID : getCurrentUserId();
    const value = await readState(key, userId);
    if (value === null) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return apiOk(value);
  } catch (error) {
    return apiError(error);
  }
}

// POST /api/state  { key, value }  —— "content:" 前缀只有管理员能写；其余 upsert 到当前用户名下。
export async function POST(request: Request) {
  try {
    const { key, value } = stateWriteSchema.parse(await request.json());

    if (isContentKey(key)) {
      if (!isCurrentUserAdmin()) return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
      await writeState(key, value, CONTENT_USER_ID);
      return apiOk({ ok: true });
    }

    const userId = getCurrentUserId();
    await writeState(key, value, userId);
    return apiOk({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
