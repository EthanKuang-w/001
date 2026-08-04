"use client";

import { useCallback, useEffect, useState } from "react";

export type AuthUser = { id: string; email: string; role: "admin" | "student" };

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
};

async function readJson(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

// 简单的登录态 hook：挂载时查 /api/auth/me，并暴露 login/signup/logout。
// 未登录不会阻塞其它功能——所有云端数据仍会挂在访客 id 下正常读写。
export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        setState({ user: null, loading: false });
        return;
      }
      const body = await readJson(res);
      setState({ user: body?.data ?? null, loading: false });
    } catch {
      setState({ user: null, loading: false });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await readJson(res);
    if (!res.ok) throw new Error(body?.error ?? "登录失败");
    setState({ user: body.data, loading: false });
    return body.data as AuthUser;
  }, []);

  const signup = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await readJson(res);
    if (!res.ok) throw new Error(body?.error ?? "注册失败");
    setState({ user: body.data, loading: false });
    return body.data as AuthUser;
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setState({ user: null, loading: false });
  }, []);

  return { user: state.user, loading: state.loading, login, signup, logout, refresh };
}
