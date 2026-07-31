import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { readState, writeState } from "@/server/state/state-service";
import { stateWriteSchema } from "@/server/validation";

// GET /api/state?key=...  —— 读单用户某个 key 的状态；无记录返回 404 让客户端回落本地。
export async function GET(request: Request) {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!key) return NextResponse.json({ error: "Missing key" }, { status: 400 });
    const value = await readState(key);
    if (value === null) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return apiOk(value);
  } catch (error) {
    return apiError(error);
  }
}

// POST /api/state  { key, value }  —— upsert 单用户某个 key 的状态。
export async function POST(request: Request) {
  try {
    const { key, value } = stateWriteSchema.parse(await request.json());
    await writeState(key, value);
    return apiOk({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
