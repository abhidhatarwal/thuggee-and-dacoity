import { NextResponse } from "next/server";
import { z } from "zod";
import { canResetCredentialsAndOnboard } from "@/lib/rbac";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { resetAllOnboardingProfilesBySuperAdmin } from "@/lib/services/repository";

const resetSchema = z.object({
  mode: z.enum(["mark_pending", "remove_non_super_admin"]).default("remove_non_super_admin"),
});

export async function POST(req: Request) {
  try {
    const session = await requireModuleAccess("users");
    if (!canResetCredentialsAndOnboard(session.user.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admin may reset onboarding profiles." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reset mode." }, { status: 400 });
    }

    const affectedCount = await resetAllOnboardingProfilesBySuperAdmin(
      session.user,
      parsed.data.mode
    );
    return NextResponse.json({ affectedCount, mode: parsed.data.mode });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to reset onboarding profiles." },
      { status: 400 }
    );
  }
}
