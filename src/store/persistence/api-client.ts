"use client";

// 与服务端状态接口（C3 将实现的 /api/state）对话的薄客户端。
// 响应信封约定为 { data }，与 src/server/http.ts 的 apiOk 保持一致。

export type ApiClient = {
  get<T>(key: string): Promise<T>;
  put<T>(key: string, value: T): Promise<void>;
};

export function createApiClient(baseUrl = ""): ApiClient {
  return {
    async get<T>(key: string): Promise<T> {
      const res = await fetch(`${baseUrl}/api/state?key=${encodeURIComponent(key)}`, {
        method: "GET",
        headers: { "content-type": "application/json" },
      });
      if (!res.ok) throw new Error(`state read failed: ${res.status}`);
      const body = (await res.json()) as { data: T };
      return body.data;
    },
    async put<T>(key: string, value: T): Promise<void> {
      const res = await fetch(`${baseUrl}/api/state`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (!res.ok) throw new Error(`state write failed: ${res.status}`);
    },
  };
}
