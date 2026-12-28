import React from "react";
import { redirect } from "next/navigation";
import { UsersAdminClient } from "@/components/admin/UsersAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listUsersAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "users")) redirect("/admin");
  const users = await listUsersAdmin();
  return <UsersAdminClient users={users} actorRole={session.user.roleSlug} />;
}
