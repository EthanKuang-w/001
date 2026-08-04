import { NextResponse } from "next/server";
import { isCurrentUserAdmin } from "@/server/auth/current-user";

// 管理员接口的统一门槛：非管理员一律 403，不暴露任何数据。
export function requireAdminOr403(): NextResponse | null {
  if (!isCurrentUserAdmin()) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }
  return null;
}
