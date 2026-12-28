import React from "react";
import { redirect } from "next/navigation";
import { OrgChartClient } from "@/components/admin/OrgChartClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";

export const dynamic = "force-dynamic";

export default async function AdminOrgChartPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "org-chart")) {
    redirect("/admin");
  }

  return <OrgChartClient />;
}
