import { NextResponse } from "next/server";
import { canResetCredentialsAndOnboard, getRoleDisplayName, isReaderRole } from "@/lib/rbac";
import { generateStrongTemporaryPassword } from "@/lib/security";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { createOrUpdateStaffUser } from "@/lib/services/repository";
import { superAdminOnboardSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const session = await requireModuleAccess("users");
    if (!canResetCredentialsAndOnboard(session.user.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admin may onboard users and issue credentials." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = superAdminOnboardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const tempPassword = parsed.data.password?.trim() || generateStrongTemporaryPassword(14);
    const nowIso = new Date().toISOString();

    const user = await createOrUpdateStaffUser(session.user, {
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      roleSlug: parsed.data.roleSlug,
      title: parsed.data.title || undefined,
      department: parsed.data.department || undefined,
      phoneNumber: parsed.data.phoneNumber || undefined,
      isActive: true,
      password: tempPassword,
      onboardingStatus: "invited",
      invitedAt: nowIso,
      mustChangePassword: true,
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thetdd.online";
    const profilePath = isReaderRole(user.roleSlug) ? "/account/profile?onboarding=1" : "/admin/profile?onboarding=1";
    const loginUrl = `${siteUrl}/auth/login?redirect=${encodeURIComponent(profilePath)}`;

    let emailStatus: string = "skipped";
    if (parsed.data.sendEmail) {
      const roleLabel = getRoleDisplayName(user.roleSlug);
      const paragraphs = [
        `Dear ${user.fullName},`,
        `You have been provisioned with an institutional ${roleLabel} account at the Thuggee and Dacoity Department (TDD).`,
        parsed.data.includeTempPasswordInEmail
          ? `Sign-In Email: ${user.email}\nTemporary Password: ${tempPassword}`
          : `Sign-In Email: ${user.email}\nYour temporary password is being shared separately by the Super Admin.`,
        "Upon signing in, please update your personal password and complete your institutional profile (contact details, department information, qualifications, and emergency contact).",
      ];
      const mail = await sendInstitutionalEmail({
        kind: "contributor_invitation",
        to: user.email,
        from: "TDD Super Admin <contact@thetdd.online>",
        replyTo: "contact@thetdd.online",
        subject: `Onboarding Invitation: ${roleLabel} — Thuggee and Dacoity Department`,
        previewText: `Complete your ${roleLabel} onboarding and institutional profile at TDD.`,
        heading: `Institutional Onboarding · ${roleLabel}`,
        bodyParagraphs: paragraphs,
        ctaLabel: "Sign In & Complete Profile",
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
      { error: err instanceof Error ? err.message : "Unable to onboard user." },
      { status: 400 }
    );
  }
}
