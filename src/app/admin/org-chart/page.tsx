import React from "react";
import { redirect } from "next/navigation";
import { OrgChartClient } from "@/components/admin/OrgChartClient";
import { canManageUsersAndAudit } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";

export const dynamic = "force-dynamic";

export default async function AdminOrgChartPage() {
  const session = await getCurrentSession();
  if (!session || !canManageUsersAndAudit(session.user.roleSlug)) {
    redirect("/admin");
  }

  return <OrgChartClient />;
}
