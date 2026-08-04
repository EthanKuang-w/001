"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import { getTodayDateStr } from "@/lib/date";
import { useAuth } from "@/features/auth/useAuth";

const NAV_ITEMS = [
  { href: "/", icon: "🏠", label: "Home" },
  { href: "/vocabulary", icon: "📚", label: "Vocabulary" },
  { href: "/typing", icon: "⌨️", label: "Spelling" },
  { href: "/listening", icon: "🎧", label: "Listening" },
  { href: "/reading", icon: "📖", label: "Reading" },
  { href: "/writing", icon: "✍️", label: "Writing" },
  { href: "/speaking", icon: "🎤", label: "Speaking" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const doneToday = useAppStore((s) => s.doneToday);
  const tasksCompletedToday = Object.values(doneToday).filter(Boolean).length;
  const totalTasksToday = 6;
  const taskProgressPct = Math.round((tasksCompletedToday / totalTasksToday) * 100);

  return (
    <aside className="w-full lg:w-[232px] lg:shrink-0 bg-sidebar flex lg:flex-col p-3 lg:p-6 lg:px-4 lg:sticky lg:top-0 lg:h-screen overflow-x-auto lg:overflow-x-visible">
      <div className="flex items-center gap-2.5 px-2 lg:pb-6 shrink-0 mr-2 lg:mr-0">
        <div className="w-[34px] h-[34px] rounded-[10px] bg-blue flex items-center justify-center text-[17px] font-black text-white">
          I
        </div>
        <div className="hidden sm:block text-white font-black text-base whitespace-nowrap">IELTS Prep</div>
      </div>

      <nav className="flex lg:flex-col gap-1 min-w-0">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 lg:gap-3 py-2.5 lg:py-[11px] px-3 rounded-xl transition-colors whitespace-nowrap"
              style={{
                background: isActive ? "rgba(28,176,246,0.12)" : "transparent",
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span
                className="hidden md:inline text-sm font-extrabold"
                style={{ color: isActive ? "#1cb0f6" : "rgba(255,255,255,0.65)" }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {user?.role === "admin" && (
        <>
          <Link
            href="/admin/rewrite"
            className="hidden lg:block text-[11px] font-bold text-white/40 hover:text-white/70 px-3 mt-2"
          >
            ⚙️ 内容管理
          </Link>
          <Link
            href="/admin/users"
            className="hidden lg:block text-[11px] font-bold text-white/40 hover:text-white/70 px-3 mt-1"
          >
            👥 用户进度
          </Link>
        </>
      )}

      {!loading && (
        <div className="hidden lg:flex items-center gap-2 px-3 mt-2">
          {user ? (
            <>
              <span className="text-[11px] font-bold text-white/50 truncate">{user.email}</span>
              <button
                onClick={() => logout()}
                className="text-[11px] font-bold text-white/40 hover:text-white/70 shrink-0"
              >
                退出
              </button>
            </>
          ) : (
            <Link href="/login" className="text-[11px] font-bold text-white/40 hover:text-white/70">
              👤 登录 / 注册
            </Link>
          )}
        </div>
      )}

      <div className="hidden lg:block flex-1" />

      <Link
        href="/progress"
        className="hidden lg:block bg-white/[0.06] hover:bg-white/10 rounded-2xl p-3.5 cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-[10px] bg-white/10 flex items-center justify-center text-[17px] shrink-0">
            🗓️
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-extrabold text-white">{getTodayDateStr()}</div>
            <div className="text-[11px] font-bold text-white/50">
              {tasksCompletedToday}/{totalTasksToday} tasks done
            </div>
          </div>
        </div>
        <div className="h-2 bg-white/[0.12] rounded-md overflow-hidden">
          <div
            className="h-full rounded-md transition-all duration-500"
            style={{ background: "linear-gradient(90deg,#58cc02,#2fb800)", width: `${taskProgressPct}%` }}
          />
        </div>
      </Link>
    </aside>
  );
}