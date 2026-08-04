import { getSql } from "@/server/db/client";

export type UserRole = "admin" | "student";

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

let schemaReady: Promise<void> | null = null;

// 幂等建表：users 表，email 唯一，id 用于挂载 app_state.user_id。
// role 用 ALTER ... IF NOT EXISTS 补，兼容表已存在但还没有这列的情况。
export function ensureUsersSchema(sql: ReturnType<typeof getSql>): Promise<void> {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS users (
        id            TEXT PRIMARY KEY,
        email         TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `
      .then(() => sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student';`)
      .then(() => undefined);
  }
  return schemaReady;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toUserRecord(row: any): UserRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role === "admin" ? "admin" : "student",
    createdAt: row.created_at,
  };
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const rows = await sql`
    SELECT id, email, password_hash, role, created_at FROM users
    WHERE email = ${normalizeEmail(email)}
    LIMIT 1;
  `;
  return rows.length ? toUserRecord(rows[0]) : null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const rows = await sql`
    SELECT id, email, password_hash, role, created_at FROM users
    WHERE id = ${id}
    LIMIT 1;
  `;
  return rows.length ? toUserRecord(rows[0]) : null;
}

export async function listUsers(): Promise<Omit<UserRecord, "passwordHash">[]> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const rows = await sql`
    SELECT id, email, role, created_at FROM users
    ORDER BY created_at ASC;
  `;
  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role === "admin" ? "admin" : "student",
    createdAt: row.created_at,
  }));
}

export async function createUser(email: string, passwordHash: string, role: UserRole = "student"): Promise<UserRecord> {
  const sql = getSql();
  await ensureUsersSchema(sql);
  const id = crypto.randomUUID();
  const rows = await sql`
    INSERT INTO users (id, email, password_hash, role)
    VALUES (${id}, ${normalizeEmail(email)}, ${passwordHash}, ${role})
    RETURNING id, email, password_hash, role, created_at;
  `;
  return toUserRecord(rows[0]);
}
