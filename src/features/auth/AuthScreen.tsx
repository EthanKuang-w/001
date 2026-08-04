"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";

type Mode = "login" | "signup";

export function AuthScreen() {
  const router = useRouter();
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitLabel = mode === "login" ? "登录" : "注册";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(email, password);
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "出错了，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[380px] mx-auto pt-10">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-[14px] bg-blue mx-auto flex items-center justify-center text-2xl font-black text-white mb-3">
          I
        </div>
        <div className="font-black text-ink text-xl">{mode === "login" ? "登录" : "注册"}</div>
        <div className="text-sm text-muted3 font-semibold mt-1">IELTS Prep</div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-card space-y-4">
        <div>
          <label htmlFor="auth-email" className="text-xs font-extrabold text-muted2 mb-1 block">
            {mode === "login" ? "邮箱 / 用户名" : "邮箱"}
          </label>
          <input
            id="auth-email"
            type={mode === "login" ? "text" : "email"}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-blue"
            placeholder={mode === "login" ? "you@example.com / admin" : "you@example.com"}
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="text-xs font-extrabold text-muted2 mb-1 block">
            密码
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-blue"
            placeholder="至少 6 位"
          />
        </div>

        {error && <div className="text-xs font-bold text-red-500">{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue text-white font-extrabold text-sm py-2.5 rounded-xl disabled:opacity-60"
        >
          {submitting ? "处理中..." : submitLabel}
        </button>
      </form>

      <button
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setError(null);
        }}
        className="w-full text-center text-xs font-bold text-muted3 mt-4"
      >
        {mode === "login" ? "还没有账号？去注册" : "已有账号？去登录"}
      </button>
    </div>
  );
}
