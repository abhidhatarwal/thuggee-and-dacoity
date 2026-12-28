import { NextResponse } from "next/server";
import { normalizePortalVisibility } from "@/lib/portal-visibility";
import { isSuperAdminRole } from "@/lib/rbac";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/services/repository";
import { siteSettingsUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireModuleAccess("settings");
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireModuleAccess("settings");
    const body = await req.json().catch(() => null);
    const parsed = siteSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }
    const existing = await getSiteSettings();
    let normalizedVisibility = parsed.data.portalVisibility
      ? normalizePortalVisibility(parsed.data.portalVisibility)
      : undefined;

    if (normalizedVisibility && !isSuperAdminRole(session.user.roleSlug)) {
      const currentNormalized = normalizePortalVisibility(existing.portalVisibility);
      normalizedVisibility = {
        ...normalizedVisibility,
        super_admin: currentNormalized.super_admin,
        ceo: currentNormalized.ceo,
        coo: currentNormalized.coo,
        operations: currentNormalized.operations,
      };
    }

    const updated = await updateSiteSettings(session.user, {
      ...parsed.data,
      pressEmail: parsed.data.pressEmail || null,
      portalVisibility: normalizedVisibility,
    });
    return NextResponse.json({ settings: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update settings." }, { status: 500 });
  }
}
