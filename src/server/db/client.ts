import { neon } from "@neondatabase/serverless";

// 惰性创建连接：构建期或缺少 DATABASE_URL 时不报错，
// 而是在请求内抛错，交由上层回落本地缓存。
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

// 单用户键值状态表：按 key 存 JSON，支撑 /api/state 的通用 read/write。
// 与 src/store/persistence 的 ProgressStore 契约对应（云优先，本地兜底）。
let schemaReady: Promise<void> | null = null;

// 幂等建表，每个运行实例首次用到时执行一次。
export function ensureSchema(sql: ReturnType<typeof getSql>): Promise<void> {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS app_state (
        user_id    TEXT NOT NULL,
        key        TEXT NOT NULL,
        value      JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, key)
      );
    `.then(() => undefined);
  }
  return schemaReady;
}
