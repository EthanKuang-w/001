"use client";

import { createApiClient } from "./api-client";
import { CloudFirstStore } from "./cloud-first-store";
import { LocalStore } from "./local-store";
import type { ProgressStore } from "./types";

export * from "./types";
export { LocalStore } from "./local-store";
export { CloudFirstStore } from "./cloud-first-store";
export { createApiClient } from "./api-client";
export type { ApiClient } from "./api-client";

let store: ProgressStore | null = null;

// 应用统一入口：默认云优先（本地兜底）。服务端接口未就位时会自动只用本地。
export function getProgressStore(): ProgressStore {
  if (!store) {
    store = new CloudFirstStore(createApiClient(), new LocalStore());
  }
  return store;
}
