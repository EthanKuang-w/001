"use client";

import { CloseHeader } from "./CloseHeader";

// 功能暂时下线时的占位页：保留入口和路由，但不加载真正的练习逻辑。
export function ComingSoon({ title, emoji = "🚧" }: { title: string; emoji?: string }) {
  return (
    <div className="max-w-2xl mx-auto py-4">
      <CloseHeader title={title} />
      <div className="bg-white rounded-2xl shadow-[0_2px_6px_rgba(16,24,43,0.08)] p-10 flex flex-col items-center text-center gap-3">
        <div className="text-5xl">{emoji}</div>
        <div className="font-black text-ink text-lg">功能升级中，敬请期待</div>
        <div className="text-sm font-bold text-ink/50">这部分内容正在重新制作，稍后回来看看吧。</div>
      </div>
    </div>
  );
}
