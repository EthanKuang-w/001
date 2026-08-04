"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/useAuth";

// 管理页面的前端门槛：非管理员看不到内容（真正的权限校验在服务端 API 里做）。
export function RequireAdmin({ children }: { readonly children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user?.role !== "admin") {
    return (
      <div className="max-w-[480px] mx-auto pt-16 text-center">
        <div className="text-4xl mb-3">🔒</div>
        <div className="font-black text-ink text-lg mb-1">仅限管理员访问</div>
        <div className="text-sm text-muted3 font-semibold">用管理员账号登录后再来看看。</div>
      </div>
    );
  }

  return <>{children}</>;
}
