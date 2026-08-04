import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/server/http";
import { requireAdminOr403 } from "@/server/auth/require-admin";
import { findUserById } from "@/server/auth/user-repo";
import { listStateForUser } from "@/server/state/state-service";

// GET /api/admin/users/[id]/state —— 管理员查看某个学生名下的全部云端进度记录。
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const denied = requireAdminOr403();
  if (denied) return denied;

  try {
    const user = await findUserById(params.id);
    if (!user) return NextResponse.json({ error: "用户不存在" }, { status: 404 });

    const entries = await listStateForUser(params.id);
    return apiOk({ user: { id: user.id, email: user.email, role: user.role }, entries });
  } catch (error) {
    return apiError(error);
  }
}
