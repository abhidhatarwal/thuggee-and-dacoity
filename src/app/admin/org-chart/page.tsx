import React from "react";
import { redirect } from "next/navigation";
import { OrgChartClient } from "@/components/admin/OrgChartClient";
import { canManageUsersAndAudit } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listResearchAreas, listUsersAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminOrgChartPage() {
  const session = await getCurrentSession();
  if (!session || !canManageUsersAndAudit(session.user.roleSlug)) {
    redirect("/admin");
  }

  const [users, researchAreas] = await Promise.all([
    listUsersAdmin(),
    listResearchAreas(),
  ]);

  const staffUsers = users.filter((u) => u.roleSlug !== "subscriber");

  return <OrgChartClient staffUsers={staffUsers} researchAreas={researchAreas} />;
}
