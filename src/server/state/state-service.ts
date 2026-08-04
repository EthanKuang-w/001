import { ensureSchema, getSql } from "@/server/db/client";
import { GUEST_USER_ID } from "@/server/auth/current-user";

// 读某个 key 的状态；不存在返回 null，由上层决定是否回落本地。
// userId 缺省时落到访客 id，兼容登录系统上线前写入的旧数据。
export async function readState<T = unknown>(key: string, userId: string = GUEST_USER_ID): Promise<T | null> {
  const sql = getSql();
  await ensureSchema(sql);
  const rows = await sql`
    SELECT value FROM app_state
    WHERE user_id = ${userId} AND key = ${key}
    LIMIT 1;
  `;
  return rows.length ? (rows[0].value as T) : null;
}

// 写某个 key 的状态（存在则覆盖）。
export async function writeState(key: string, value: unknown, userId: string = GUEST_USER_ID): Promise<void> {
  const sql = getSql();
  await ensureSchema(sql);
  await sql`
    INSERT INTO app_state (user_id, key, value, updated_at)
    VALUES (${userId}, ${key}, ${JSON.stringify(value)}::jsonb, now())
    ON CONFLICT (user_id, key)
    DO UPDATE SET value = EXCLUDED.value, updated_at = now();
  `;
}

export type StateEntry = { key: string; value: unknown; updatedAt: string };

// 列出某个用户名下的全部状态记录，供管理员查看该用户进度用。
export async function listStateForUser(userId: string): Promise<StateEntry[]> {
  const sql = getSql();
  await ensureSchema(sql);
  const rows = await sql`
    SELECT key, value, updated_at FROM app_state
    WHERE user_id = ${userId}
    ORDER BY updated_at DESC;
  `;
  return rows.map((row) => ({ key: row.key, value: row.value, updatedAt: row.updated_at }));
}
