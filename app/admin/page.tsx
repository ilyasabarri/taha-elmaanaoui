import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminClientShell from "@/components/admin/AdminClientShell";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio OS — Taha El Maanaoui",
  description: "Client quote management and post-production pipeline dashboard.",
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  return <AdminClientShell initialAuthenticated={authenticated} />;
}
