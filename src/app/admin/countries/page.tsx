import React from "react";
import { redirect } from "next/navigation";
import { CountriesAdminClient } from "@/components/admin/CountriesAdminClient";
import { canAccessAdminModule } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listCountryProfiles, listRegions } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminCountriesPage() {
  const session = await getCurrentSession();
  if (!session || !canAccessAdminModule(session.user.roleSlug, "countries")) redirect("/admin");
  const [countries, regions] = await Promise.all([listCountryProfiles(true), listRegions()]);
  return <CountriesAdminClient countries={countries} regions={regions} />;
}
