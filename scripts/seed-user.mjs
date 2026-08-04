// 创建/重置任意测试账号：node scripts/seed-user.mjs <email> <password> [role]
// role 默认 student，登录标识可以不是真实邮箱格式（登录接口对此做了放宽）。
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

const [, , email, password, role = "student"] = process.argv;
if (!email || !password) {
  console.error("用法: node scripts/seed-user.mjs <email> <password> [role]");
  process.exit(1);
}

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

const passwordHash = await bcrypt.hash(password, 12);
const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1;`;

if (existing.length) {
  await sql`UPDATE users SET password_hash = ${passwordHash}, role = ${role} WHERE email = ${email};`;
  console.log("已更新账号:", email, "role:", role);
} else {
  await sql`
    INSERT INTO users (id, email, password_hash, role)
    VALUES (${randomUUID()}, ${email}, ${passwordHash}, ${role});
  `;
  console.log("已创建账号:", email, "role:", role);
}
