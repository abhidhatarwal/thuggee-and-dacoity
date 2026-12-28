import { NextResponse } from "next/server";
import { canResetCredentialsAndOnboard, getRoleDisplayName, isReaderRole } from "@/lib/rbac";
import { generateStrongTemporaryPassword } from "@/lib/security";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { getUserByIdAdmin, resetUserCredentialsBySuperAdmin } from "@/lib/services/repository";
import { superAdminResetCredentialsSchema } from "@/lib/validation";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireModuleAccess("users");
    if (!canResetCredentialsAndOnboard(session.user.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admin may generate or reset user credentials." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await getUserByIdAdmin(id);
    if (!existing) {
      return NextResponse.json({ error: "User account not found." }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    const parsed = superAdminResetCredentialsSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const tempPassword = parsed.data.newPassword?.trim() || generateStrongTemporaryPassword(14);
    const user = await resetUserCredentialsBySuperAdmin(
      session.user,
      id,
      tempPassword,
      parsed.data.requirePasswordChange
    );

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thetdd.online";
    const profilePath = isReaderRole(user.roleSlug) ? "/account/profile?onboarding=1" : "/admin/profile?onboarding=1";
    const loginUrl = `${siteUrl}/auth/login?redirect=${encodeURIComponent(profilePath)}`;

    let emailStatus: string = "skipped";
    if (parsed.data.sendEmail) {
      const roleLabel = getRoleDisplayName(user.roleSlug);
      const mail = await sendInstitutionalEmail({
        kind: "password_reset",
        to: user.email,
        from: "TDD Super Admin <contact@thetdd.online>",
        replyTo: "contact@thetdd.online",
        subject: `Credentials Reset: ${roleLabel} — Thuggee and Dacoity Department`,
        previewText: "Your institutional TDD portal credentials have been reset.",
        heading: "Institutional Credentials Reset",
        bodyParagraphs: [
          `Dear ${user.fullName},`,
          `An updated temporary password has been issued for your ${roleLabel} account (${user.email}).`,
          `Temporary Password: ${tempPassword}`,
          "Please sign in and set a new personal password on your profile page.",
        ],
        ctaLabel: "Sign In & Update Password",
        ctaUrl: loginUrl,
        footerNote: "Thuggee and Dacoity Department (TDD) — Insight Unveiled.",
      });
      emailStatus = mail.status;
    }

    return NextResponse.json({
      user,
      temporaryPassword: tempPassword,
      emailStatus,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to reset credentials." },
      { status: 400 }
    );
  }
}
