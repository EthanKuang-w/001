// 存储抽象层：前端只依赖 ProgressStore 接口，不关心数据在云端还是浏览器。
// 云优先 + 本地兜底的具体实现见 cloud-first-store.ts。

// 先单用户、不做登录：所有数据先挂在一个固定用户下。
export const DEFAULT_USER_ID = "local-user";

// 读取来源：命中云端，还是回落到了本地缓存。
export type StoreSource = "cloud" | "local";

export type ReadResult<T> = {
  value: T;
  source: StoreSource;
};

export type WriteResult = {
  // 数据最终落在哪：写云成功为 "cloud"，云不可用时退化为仅本地。
  persisted: StoreSource;
};

export interface ProgressStore {
  read<T>(key: string, fallback: T): Promise<ReadResult<T>>;
  write<T>(key: string, value: T): Promise<WriteResult>;
}
