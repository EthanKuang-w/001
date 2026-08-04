import { apiError, apiOk } from "@/server/http";
import { requireAdminOr403 } from "@/server/auth/require-admin";
import { listUsers } from "@/server/auth/user-repo";

// GET /api/admin/users —— 管理员查看所有注册用户（不含密码）。
export async function GET() {
  const denied = requireAdminOr403();
  if (denied) return denied;

  try {
    const users = await listUsers();
    return apiOk(users);
  } catch (error) {
    return apiError(error);
  }
}
