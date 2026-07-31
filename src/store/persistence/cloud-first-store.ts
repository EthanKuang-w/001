"use client";

import type { ApiClient } from "./api-client";
import { LocalStore } from "./local-store";
import type { ProgressStore, ReadResult, WriteResult } from "./types";

// 云优先 + 本地兜底：
// - 读：先问云端，成功则写穿本地缓存；云端不可用时回落本地缓存。
// - 写：先写本地（永不丢），再尝试写云；云失败则退化为仅本地。
export class CloudFirstStore implements ProgressStore {
  constructor(
    private readonly api: ApiClient,
    private readonly local: LocalStore = new LocalStore(),
  ) {}

  async read<T>(key: string, fallback: T): Promise<ReadResult<T>> {
    try {
      const value = await this.api.get<T>(key);
      await this.local.write(key, value);
      return { value, source: "cloud" };
    } catch {
      return this.local.read(key, fallback);
    }
  }

  async write<T>(key: string, value: T): Promise<WriteResult> {
    await this.local.write(key, value);
    try {
      await this.api.put(key, value);
      return { persisted: "cloud" };
    } catch {
      return { persisted: "local" };
    }
  }
}
