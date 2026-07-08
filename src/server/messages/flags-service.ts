import type { NeedExplainItem } from "@/types";

const demoFlags: NeedExplainItem[] = [];

export async function toggleNeedExplainFlag(input: Omit<NeedExplainItem, "key" | "date">) {
  const key = `${input.skill}-${input.num}`;
  const existingIndex = demoFlags.findIndex((item) => item.key === key);

  if (existingIndex >= 0) {
    const [removed] = demoFlags.splice(existingIndex, 1);
    return { flagged: false, item: removed };
  }

  const item: NeedExplainItem = { ...input, key, date: "刚刚" };
  demoFlags.unshift(item);
  return { flagged: true, item };
}
