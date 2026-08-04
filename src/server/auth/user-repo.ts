import { getSql } from "@/server/db/client";

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

let schemaReady: Promise<void> | null = null;

// 幂等建表：users 表，email 唯一，id 用于挂载 app_state.user_id。
export function ensureUsersSchema(sql: ReturnType<typeof getSql>): Promise<void> {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS users (
        id            TEXT PRIMARY KEY,
        email         TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `.then(() => undefined);
  }
  return schemaReady;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const rows = await sql`
    SELECT id, email, password_hash, created_at FROM users
    WHERE email = ${normalizeEmail(email)}
    LIMIT 1;
  `;
  if (!rows.length) return null;
  const row = rows[0];
  return { id: row.id, email: row.email, passwordHash: row.password_hash, createdAt: row.created_at };
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const rows = await sql`
    SELECT id, email, password_hash, created_at FROM users
    WHERE id = ${id}
    LIMIT 1;
  `;
  if (!rows.length) return null;
  const row = rows[0];
  return { id: row.id, email: row.email, passwordHash: row.password_hash, createdAt: row.created_at };
}

export async function createUser(email: string, passwordHash: string): Promise<UserRecord> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const id = crypto.randomUUID();
  const rows = await sql`
    INSERT INTO users (id, email, password_hash)
    VALUES (${id}, ${normalizeEmail(email)}, ${passwordHash})
    RETURNING id, email, password_hash, created_at;
  `;
  const row = rows[0];
  return { id: row.id, email: row.email, passwordHash: row.password_hash, createdAt: row.created_at };
}
