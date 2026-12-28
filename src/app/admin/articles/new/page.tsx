import React from "react";
import { redirect } from "next/navigation";
import { ArticleEditorClient } from "@/components/admin/ArticleEditorClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticleCategories, listContributors, listResearchAreas } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "articles")) redirect("/admin");

  const [categories, researchAreas, contributors] = await Promise.all([
    listArticleCategories(),
    listResearchAreas(),
    listContributors(true),
  ]);

  return (
    <ArticleEditorClient
      categories={categories}
      researchAreas={researchAreas}
      contributors={contributors}
      userRole={session.user.roleSlug}
    />
  );
}
