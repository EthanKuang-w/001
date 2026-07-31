"use client";

import type { ProgressStore, ReadResult, WriteResult } from "./types";

const PREFIX = "ielts-store-v1";

function storageKey(key: string) {
  return `${PREFIX}:${key}`;
}

// 浏览器 localStorage 实现：既是离线主存，也是云端的本地缓存/兜底。
export class LocalStore implements ProgressStore {
  async read<T>(key: string, fallback: T): Promise<ReadResult<T>> {
    if (typeof window === "undefined") return { value: fallback, source: "local" };
    try {
      const raw = window.localStorage.getItem(storageKey(key));
      if (!raw) return { value: fallback, source: "local" };
      return { value: JSON.parse(raw) as T, source: "local" };
    } catch {
      return { value: fallback, source: "local" };
    }
  }

  async write<T>(key: string, value: T): Promise<WriteResult> {
    if (typeof window === "undefined") return { persisted: "local" };
    try {
      window.localStorage.setItem(storageKey(key), JSON.stringify(value));
    } catch {
      // 存储被禁用或已满时，保持内存可用，不抛错打断练习。
    }
    return { persisted: "local" };
  }
}
