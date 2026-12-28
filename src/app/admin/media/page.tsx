import React from "react";
import { redirect } from "next/navigation";
import { MediaAdminClient } from "@/components/admin/MediaAdminClient";
import { canAccessAdminModule, canApproveOrPublishArticle } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { listMediaAssetsAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "media")) redirect("/admin");

  const allAssets = await listMediaAssetsAdmin();
  const assets = canApproveOrPublishArticle(session.user.roleSlug)
    ? allAssets
    : allAssets.filter((a) => !a.isPrivate);

  return <MediaAdminClient assets={assets} />;
}
