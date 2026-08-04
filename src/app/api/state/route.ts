import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { readState, writeState } from "@/server/state/state-service";
import { stateWriteSchema } from "@/server/validation";
import { getCurrentUserId } from "@/server/auth/current-user";

// GET /api/state?key=...  —— 读当前用户（未登录则访客）某个 key 的状态；无记录返回 404 让客户端回落本地。
export async function GET(request: Request) {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!key) return NextResponse.json({ error: "Missing key" }, { status: 400 });
    const userId = getCurrentUserId();
    const value = await readState(key, userId);
    if (value === null) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return apiOk(value);
  } catch (error) {
    return apiError(error);
  }
}

// POST /api/state  { key, value }  —— upsert 当前用户（未登录则访客）某个 key 的状态。
export async function POST(request: Request) {
  try {
    const { key, value } = stateWriteSchema.parse(await request.json());
    const userId = getCurrentUserId();
    await writeState(key, value, userId);
    return apiOk({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
