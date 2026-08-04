import { RewriteContentAdmin } from "@/features/writing/rewrite/admin/RewriteContentAdmin";
import { RequireAdmin } from "@/features/auth/RequireAdmin";

export default function AdminRewritePage() {
  return (
    <RequireAdmin>
      <RewriteContentAdmin />
    </RequireAdmin>
  );
}
