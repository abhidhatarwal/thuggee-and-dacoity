import React from "react";
import { redirect } from "next/navigation";
import { DatasetsAdminClient } from "@/components/admin/DatasetsAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listDatasets } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminDatasetsPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "datasets")) redirect("/admin");
  const datasets = await listDatasets(true);
  return <DatasetsAdminClient datasets={datasets} />;
}
