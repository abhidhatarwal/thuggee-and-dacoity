import React from "react";
import { redirect } from "next/navigation";
import { PublicationsAdminClient } from "@/components/admin/PublicationsAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listAllPublicationsAdmin, listPublicationCategories, listResearchAreas } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminPublicationsPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "publications")) redirect("/admin");

  const [publications, categories, researchAreas] = await Promise.all([
    listAllPublicationsAdmin(),
    listPublicationCategories(),
    listResearchAreas(),
  ]);

  return (
    <PublicationsAdminClient
      publications={publications}
      categories={categories}
      researchAreas={researchAreas}
    />
  );
}
