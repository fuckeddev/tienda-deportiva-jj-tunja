import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAuthenticatedAdmin } from "@/server/auth/guard";
import { getAdminOverview } from "@/server/services/adminService";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "ADMIN") {
    redirect("/admin/login");
  }

  const initialOverview = await getAdminOverview();
  return <AdminShell adminUser={admin} initialData={initialOverview} />;
}
