import React from "react";
import { redirect } from "next/navigation";
import { NavigationAdminClient } from "@/components/admin/NavigationAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getAllNavigationItemsAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "navigation")) redirect("/admin");
  const items = await getAllNavigationItemsAdmin();
  return <NavigationAdminClient items={items} />;
}
