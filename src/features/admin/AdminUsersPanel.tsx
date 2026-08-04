"use client";

import { useEffect, useState } from "react";
import { CloseHeader } from "@/components/CloseHeader";
import { RequireAdmin } from "@/features/auth/RequireAdmin";

type AdminUser = { id: string; email: string; role: "admin" | "student"; createdAt: string };
type StateEntry = { key: string; value: unknown; updatedAt: string };

async function readJson(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function UserList({ users, selectedId, onSelect }: { readonly users: AdminUser[]; readonly selectedId: string | null; readonly onSelect: (id: string) => void }) {
  if (!users.length) return <div className="text-sm text-muted3 font-semibold">还没有注册用户。</div>;

  return (
    <div className="space-y-2">
      {users.map((u) => (
        <button
          key={u.id}
          onClick={() => onSelect(u.id)}
          className="w-full text-left bg-white rounded-2xl p-4 shadow-card flex items-center gap-3"
          style={{ borderLeft: selectedId === u.id ? "3px solid #1cb0f6" : "3px solid transparent" }}
        >
          <div className="min-w-0 flex-1">
            <div className="font-extrabold text-ink text-sm truncate">{u.email}</div>
            <div className="text-xs text-muted3 font-bold">{new Date(u.createdAt).toLocaleDateString()}</div>
          </div>
          {u.role === "admin" && (
            <div className="text-[11px] font-extrabold py-0.5 px-2.5 rounded-lg bg-[#fff7e0] text-[#b5760a]">管理员</div>
          )}
        </button>
      ))}
    </div>
  );
}

type WritingSubmissionItem = {
  structureLabel: string;
  studentAnswer: string;
  verdict: "pass" | "partial" | "fail";
  structureNote: string;
  grammarErrors: { quote: string; fix: string }[];
  meaningNote: string;
  band9Gap: { estimatedBand: string; gapNote: string };
};

type WritingSubmission = {
  submittedAt: string;
  seedOpinion: string;
  seedGloss: string;
  items: WritingSubmissionItem[];
};

const VERDICT_LABEL: Record<WritingSubmissionItem["verdict"], string> = {
  pass: "✅ 通过",
  partial: "⚠️ 部分通过",
  fail: "❌ 未通过",
};

// 写作训练提交记录：学生答案 + AI 判卷回复，专门渲染成可读格式。
function WritingSubmissionList({ submissions }: { readonly submissions: WritingSubmission[] }) {
  return (
    <div className="space-y-3">
      {submissions.map((sub) => (
        <div key={sub.submittedAt} className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="font-extrabold text-ink text-sm">{sub.seedOpinion}</div>
            <div className="flex-1" />
            <div className="text-xs text-muted3 font-bold">{new Date(sub.submittedAt).toLocaleString()}</div>
          </div>
          <div className="space-y-2">
            {sub.items.map((item) => (
              <div key={item.structureLabel} className="bg-page rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold text-muted2">{item.structureLabel}</span>
                  <span className="text-xs font-bold">{VERDICT_LABEL[item.verdict]}</span>
                </div>
                <div className="text-[13px] font-semibold text-ink mb-1">{item.studentAnswer || "（未作答）"}</div>
                <div className="text-[12px] text-text2 space-y-0.5">
                  <div>结构：{item.structureNote}</div>
                  <div>语义：{item.meaningNote}</div>
                  {item.grammarErrors.length > 0 && (
                    <div>
                      语法：
                      {item.grammarErrors.map((g) => (
                        <span key={g.quote}>
                          「{g.quote}」→「{g.fix}」；
                        </span>
                      ))}
                    </div>
                  )}
                  <div>
                    9分差距：{item.band9Gap.estimatedBand}（{item.band9Gap.gapNote}）
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function StateEntryList({ entries }: { readonly entries: StateEntry[] }) {
  if (!entries.length) return <div className="text-sm text-muted3 font-semibold">这个用户还没有云端进度数据。</div>;

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div key={entry.key}>
          <div className="flex items-center gap-2 mb-1 px-1">
            <div className="font-extrabold text-ink text-sm">
              {entry.key === "progress:writing-submissions" ? "✍️ 写作训练提交记录（学生答案 + AI 回复）" : entry.key}
            </div>
            <div className="flex-1" />
            <div className="text-xs text-muted3 font-bold">{new Date(entry.updatedAt).toLocaleString()}</div>
          </div>
          {entry.key === "progress:writing-submissions" ? (
            <WritingSubmissionList submissions={entry.value as WritingSubmission[]} />
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow-card">
              <pre className="text-[12px] text-text2 font-semibold whitespace-pre-wrap break-all bg-page rounded-xl p-3 max-h-64 overflow-y-auto">
                {JSON.stringify(entry.value, null, 2)}
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminUsersPanelContent() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [entries, setEntries] = useState<StateEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/users")
      .then(async (res) => {
        const body = await readJson(res);
        if (!res.ok) throw new Error(body?.error ?? "加载失败");
        setUsers(body.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "加载失败"));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setEntries(null);
    fetch(`/api/admin/users/${selectedId}/state`)
      .then(async (res) => {
        const body = await readJson(res);
        if (!res.ok) throw new Error(body?.error ?? "加载失败");
        setEntries(body.data.entries);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "加载失败"));
  }, [selectedId]);

  return (
    <div className="max-w-[880px] mx-auto">
      <CloseHeader title="用户进度" />
      {error && <div className="text-xs font-bold text-red-500 mb-3">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-5">
        <div>
          {users === null ? (
            <div className="text-sm text-muted3 font-semibold">加载中...</div>
          ) : (
            <UserList users={users} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </div>

        <div>
          {!selectedId && <div className="text-sm text-muted3 font-semibold">选一个用户查看详细进度。</div>}
          {selectedId && entries === null && <div className="text-sm text-muted3 font-semibold">加载中...</div>}
          {selectedId && entries !== null && <StateEntryList entries={entries} />}
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPanel() {
  return (
    <RequireAdmin>
      <AdminUsersPanelContent />
    </RequireAdmin>
  );
}
