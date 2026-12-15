import AdminClientShell from "@/components/admin/AdminClientShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Studio OS — Taha El Maanaoui",
  description: "Client quote management and post-production pipeline dashboard.",
};

export default function AdminPage() {
  return <AdminClientShell />;
}
