import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileFormClient } from "@/components/profile/ProfileFormClient";
import { isStaffRole } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const session = await getCurrentSession();
  if (!session) redirect("/auth/login?redirect=/account/profile");

  return (
    <div className="bg-[#EDE7DB] py-12 text-[#111111]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/account" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
            ← Back to Account
          </Link>
          {isStaffRole(session.user.roleSlug) && (
            <Link
              href="/admin/profile"
              className="border border-[#2C1E12] bg-[#2C1E12] px-3 py-1.5 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
            >
              Open Staff Profile
            </Link>
          )}
        </div>

        <ProfileFormClient profile={session.user} mode="self" canEdit />
      </div>
    </div>
  );
}
