import { requireAdmin } from "@/lib/auth-guard";

/** Everything under /admin is for admins only; other users get a 404. */
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return children;
}
