import { NextResponse } from "next/server";
import { hasMinimumRole } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { getIntegrationStatus } from "@/lib/supabase/config";

export async function GET() {
  const session = await getCurrentSession().catch(() => null);
  if (session && hasMinimumRole(session.user.roleSlug, "admin")) {
    return NextResponse.json({
      ok: true,
      institution: "Thuggee and Dacoity Department (TDD)",
      integrations: getIntegrationStatus(),
    });
  }

  return NextResponse.json({
    ok: true,
    status: "operational",
  });
}
