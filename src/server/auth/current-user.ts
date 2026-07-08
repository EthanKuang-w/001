// Temporary auth seam. Replace this with Auth.js session lookup in Phase 1.
export async function requireCurrentUserId(): Promise<string> {
  return "demo-student";
}
