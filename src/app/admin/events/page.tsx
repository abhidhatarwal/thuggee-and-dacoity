import React from "react";
import { redirect } from "next/navigation";
import { EventsAdminClient } from "@/components/admin/EventsAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listEvents } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "events")) redirect("/admin");
  const events = await listEvents(true);
  return <EventsAdminClient events={events} />;
}
