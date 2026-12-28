import React from "react";
import { redirect } from "next/navigation";
import { ContributorsAdminClient } from "@/components/admin/ContributorsAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listContributors } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminContributorsPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "contributors")) redirect("/admin");
  const contributors = await listContributors(true);
  return <ContributorsAdminClient contributors={contributors} />;
}
