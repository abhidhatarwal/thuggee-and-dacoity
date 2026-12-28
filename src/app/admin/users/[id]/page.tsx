import React from "react";
import { notFound, redirect } from "next/navigation";
import { ProfileFormClient } from "@/components/profile/ProfileFormClient";
import {
  ALL_PRIMARY_ROLES,
  canAccessAdminModule,
  canActorAssignRole,
  canActorEditProfile,
  isSuperAdminRole,
} from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { getUserByIdAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "users")) {
    redirect("/admin");
  }

  const { id } = await params;
  const targetUser = await getUserByIdAdmin(id);
  if (!targetUser) {
    notFound();
  }

  const isSuperAdmin = isSuperAdminRole(session.user.roleSlug);
  const canEdit = canActorEditProfile(session.user.roleSlug, targetUser.roleSlug);
  const assignableRoles = ALL_PRIMARY_ROLES.filter((r) =>
    canActorAssignRole(session.user.roleSlug, r)
  );

  return (
    <ProfileFormClient
      profile={targetUser}
      mode="admin"
      canEdit={canEdit}
      isSuperAdmin={isSuperAdmin}
      assignableRoles={assignableRoles}
      backHref="/admin/users"
    />
  );
}
