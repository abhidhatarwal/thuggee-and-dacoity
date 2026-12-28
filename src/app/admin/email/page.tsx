import React from "react";
import { redirect } from "next/navigation";
import { EmailDispatchClient } from "@/components/admin/EmailDispatchClient";
import { getAllowedDepartmentSenders } from "@/lib/email-senders";
import { canAccessAdminModule, getRoleDisplayName, isStaffRole } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { getResendDomainStatus } from "@/lib/services/email";
import {
  listEmailDispatchesAdmin,
  listNewsletterSubscribersAdmin,
  listUsersAdmin,
} from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminEmailDispatchPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "email")) {
    redirect("/admin");
  }

  const allowedSenders = getAllowedDepartmentSenders(session.user.roleSlug);
  const canSeeSubscribers = canAccessAdminModule(session.user.roleSlug, "newsletter");

  const [users, subscribers, dispatches, domainStatus] = await Promise.all([
    listUsersAdmin(),
    canSeeSubscribers ? listNewsletterSubscribersAdmin() : Promise.resolve([]),
    listEmailDispatchesAdmin(session.user),
    getResendDomainStatus(),
  ]);

  const internalUsers = users
    .filter((u) => u.isActive)
    .map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      roleLabel: getRoleDisplayName(u.roleSlug),
      isStaff: isStaffRole(u.roleSlug),
    }));

  const subscriberEmails = subscribers
    .filter((s) => s.status === "active")
    .map((s) => ({
      id: s.id,
      email: s.email,
      fullName: s.fullName ?? null,
    }));

  return (
    <EmailDispatchClient
      allowedSenders={allowedSenders}
      internalUsers={internalUsers}
      subscriberEmails={subscriberEmails}
      initialDispatches={dispatches}
      domainStatus={domainStatus}
    />
  );
}
