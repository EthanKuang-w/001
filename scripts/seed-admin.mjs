// 创建/重置管理员账号：node scripts/seed-admin.mjs
// 固定用邮箱 "admin" 登录（不是真实邮箱格式，登录接口对此做了放宽）。
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const env = readFileSync(".env.local", "utf8");
  const match = env.match(/DATABASE_URL="([^"]+)"/);
  if (!match) throw new Error("DATABASE_URL not found");
  return match[1];
}

const ADMIN_EMAIL = "admin";
const ADMIN_PASSWORD = "1234567890";

const sql = neon(loadDatabaseUrl());

await sql`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;
await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student';`;

const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
const existing = await sql`SELECT id FROM users WHERE email = ${ADMIN_EMAIL} LIMIT 1;`;

if (existing.length) {
  await sql`UPDATE users SET password_hash = ${passwordHash}, role = 'admin' WHERE email = ${ADMIN_EMAIL};`;
  console.log("已更新管理员账号密码:", ADMIN_EMAIL);
} else {
  await sql`
    INSERT INTO users (id, email, password_hash, role)
    VALUES (${randomUUID()}, ${ADMIN_EMAIL}, ${passwordHash}, 'admin');
  `;
  console.log("已创建管理员账号:", ADMIN_EMAIL);
}
