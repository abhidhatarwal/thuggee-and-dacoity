import React from "react";
import { redirect } from "next/navigation";
import { ProfileFormClient } from "@/components/profile/ProfileFormClient";
import { getCurrentSession } from "@/lib/services/auth";

export const dynamic = "force-dynamic";

export default async function AdminSelfProfilePage() {
  const session = await getCurrentSession();
  if (!session) redirect("/auth/login?redirect=/admin/profile");

  return <ProfileFormClient profile={session.user} mode="self" canEdit />;
}
