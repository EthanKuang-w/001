"use client";

import { useEffect } from "react";
import { CloseHeader } from "@/components/CloseHeader";
import { useAppStore } from "@/store/app-store";

const BADGE_BY_STATUS: Record<string, { text: string; bg: string; color: string }> = {
  pending: { text: "待提交", bg: "#fff7e0", color: "#b5760a" },
  done: { text: "已完成", bg: "#e7f9e5", color: "#2fa832" },
  read: { text: "已读", bg: "#eef1f6", color: "#8b93a7" },
};

export default function MessagesPage() {
  const messages = useAppStore((s) => s.messages);
  const needExplainItems = useAppStore((s) => s.needExplainItems);
  const markMessagesRead = useAppStore((s) => s.markMessagesRead);
  const updateMessageReply = useAppStore((s) => s.updateMessageReply);
  const submitMessageReply = useAppStore((s) => s.submitMessageReply);
  const toggleNeedExplain = useAppStore((s) => s.toggleNeedExplain);

  useEffect(() => {
    markMessagesRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-[640px] mx-auto">
      <CloseHeader title="老师留言 / 作业提交" />

      {needExplainItems.map((it) => (
        <div
          key={it.key}
          className="bg-white rounded-2xl p-5 shadow-card mb-4"
          style={{ borderLeft: "3px solid #1cb0f6" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="font-extrabold text-ink text-sm">我</div>
            <div className="text-xs text-muted3 font-bold">{it.date}</div>
            <div className="flex-1" />
            <div className="text-[11px] font-extrabold py-0.5 px-2.5 rounded-lg" style={{ background: "#e8f0ff", color: "#0d8fd6" }}>
              求助中
            </div>
          </div>
          <div className="text-sm text-text2 font-semibold leading-relaxed mb-3.5">
            [{it.label}] 我对这道题有疑问，希望老师能讲解一下：{it.text}
          </div>
          <button
            onClick={() => toggleNeedExplain(it.skill, it.num, it.label, it.text)}
            className="inline-block bg-page text-muted2 text-center py-2 px-4.5 rounded-xl font-extrabold text-[12.5px]"
          >
            取消标记
          </button>
        </div>
      ))}

      {messages.map((m) => {
        const badge = BADGE_BY_STATUS[m.status];
        const isAssignmentPending = m.kind === "assignment" && m.status !== "done";
        return (
          <div key={m.id} className="bg-white rounded-2xl p-5 shadow-card mb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="font-extrabold text-ink text-sm">{m.teacher}</div>
              <div className="text-xs text-muted3 font-bold">{m.date}</div>
              <div className="flex-1" />
              <div
                className="text-[11px] font-extrabold py-0.5 px-2.5 rounded-lg"
                style={{ background: badge.bg, color: badge.color }}
              >
                {badge.text}
              </div>
            </div>
            <div className="text-sm text-text2 font-semibold leading-relaxed mb-3.5">{m.text}</div>

            {isAssignmentPending && (
              <>
                <textarea
                  value={m.reply}
                  onChange={(e) => updateMessageReply(m.id, e.target.value)}
                  placeholder="回复老师，或粘贴作业提交链接…"
                  className="w-full min-h-[70px] text-[13.5px] text-ink p-3 rounded-xl border-[1.5px] border-border1 outline-none font-semibold leading-relaxed resize-y mb-2.5"
                />
                <button
                  onClick={() => submitMessageReply(m.id)}
                  className="inline-block bg-ink text-white text-center py-2.5 px-5 rounded-xl font-extrabold text-[13px]"
                >
                  提交
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
