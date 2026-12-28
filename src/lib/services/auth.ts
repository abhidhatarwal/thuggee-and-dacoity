import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { mutateLocalStore, readLocalStore } from "../data/local-store";
import {
  canAccessAdminModule,
  hashPassword,
  hasMinimumRole,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type AdminModuleKey,
} from "../security";
import { isSupabaseConfigured } from "../supabase/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "../supabase/server";
import type { OnboardingStatus, RoleSlug, UserProfile } from "../types";
import { cachedCmsQuery, PROFILE_CACHE_TAG } from "./cache-utils";

export const SESSION_COOKIE_NAME = "tdd_session";
export const UI_AUTH_COOKIE_NAME = "tdd_ui_auth";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapSupabaseProfileRow(profile: Record<string, any>): UserProfile {
  return {
    id: String(profile.id),
    email: String(profile.email),
    personalEmail: profile.personal_email ?? undefined,
    fullName: String(profile.full_name),
    roleSlug: profile.role_slug as RoleSlug,
    title: profile.title ?? undefined,
    department: profile.department ?? undefined,
    phoneNumber: profile.phone_number ?? undefined,
    alternatePhone: profile.alternate_phone ?? undefined,
    location: profile.location ?? undefined,
    timezone: profile.timezone ?? undefined,
    organisation: profile.organisation ?? undefined,
    qualifications: profile.qualifications ?? undefined,
    expertiseAreas: profile.expertise_areas ?? undefined,
    bio: profile.bio ?? undefined,
    avatarUrl: profile.avatar_url ?? undefined,
    linkedinUrl: profile.linkedin_url ?? undefined,
    websiteUrl: profile.website_url ?? undefined,
    emergencyContactName: profile.emergency_contact_name ?? undefined,
    emergencyContactPhone: profile.emergency_contact_phone ?? undefined,
    onboardingStatus: (profile.onboarding_status as OnboardingStatus | undefined) ?? "completed",
    onboardingCompletedAt: profile.onboarding_completed_at ?? null,
    invitedAt: profile.invited_at ?? null,
    mustChangePassword: Boolean(profile.must_change_password),
    isActive: Boolean(profile.is_active),
    emailVerified: Boolean(profile.email_verified),
    lastLoginAt: profile.last_login_at ?? null,
    createdAt: String(profile.created_at),
  };
}

export interface AuthSession {
  user: UserProfile;
  mode: "supabase" | "local_store";
}

async function resolveCurrentSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();

  if (isSupabaseConfigured()) {
    const hasSbAuthCookie = cookieStore
      .getAll()
      .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
    if (!hasSbAuthCookie) return null;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const admin = createSupabaseAdminClient();
    const profile = admin
      ? await cachedCmsQuery(
          ["sb-profile", user.id],
          async () => {
            const { data } = await admin.from("profiles").select("*").eq("id", user.id).single();
            return data;
          },
          60,
          [PROFILE_CACHE_TAG]
        )
      : (await supabase.from("profiles").select("*").eq("id", user.id).single()).data;

    if (!profile || !profile.is_active) return null;

    return {
      mode: "supabase",
      user: mapSupabaseProfileRow(profile),
    };
  }

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const store = readLocalStore();
  const user = store.users.find((u) => u.id === payload.userId && u.isActive);
  if (!user) return null;

  const { passwordHash: _omit, ...safeProfile } = user;
  void _omit;
  return { user: safeProfile, mode: "local_store" };
}

export const getCurrentSession = cache(resolveCurrentSession);

export async function requireRole(minimumRole: RoleSlug): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new AuthError("Authentication required.", 401);
  }
  if (!hasMinimumRole(session.user.roleSlug, minimumRole)) {
    throw new AuthError("Forbidden: insufficient role permissions.", 403);
  }
  return session;
}

export async function requireModuleAccess(moduleKey: AdminModuleKey): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new AuthError("Authentication required.", 401);
  }
  if (!canAccessAdminModule(session.user.roleSlug, moduleKey)) {
    throw new AuthError("Forbidden: role does not have access to this module.", 403);
  }
  return session;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function authenticateWithPassword(
  email: string,
  password: string
): Promise<{ success: true; user: UserProfile; token?: string } | { success: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { success: false, error: "Authentication service unavailable." };
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) {
      return { success: false, error: error?.message || "Invalid credentials." };
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (!profile || !profile.is_active) {
      return { success: false, error: "Account is inactive or missing profile record." };
    }
    return {
      success: true,
      user: mapSupabaseProfileRow(profile),
    };
  }

  const store = readLocalStore();
  const found = store.users.find((u) => u.email.toLowerCase() === cleanEmail && u.isActive);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { success: false, error: "Invalid email or password." };
  }

  mutateLocalStore((draft) => {
    const u = draft.users.find((x) => x.id === found.id);
    if (u) u.lastLoginAt = new Date().toISOString();
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: found.id,
      actorEmail: found.email,
      actorRole: found.roleSlug,
      action: "auth.login",
      resourceType: "profiles",
      resourceId: found.id,
      metadata: { mode: "local_store" },
      createdAt: new Date().toISOString(),
    });
  });

  const token = signSessionToken({ userId: found.id, email: found.email, roleSlug: found.roleSlug });
  const { passwordHash: _omit, ...safeProfile } = found;
  void _omit;
  return { success: true, user: safeProfile, token };
}

export async function registerSubscriberAccount(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ success: true; user: UserProfile; token?: string } | { success: false; error: string }> {
  const cleanEmail = params.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();
    if (!supabase) return { success: false, error: "Authentication service unavailable." };
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: { data: { full_name: params.fullName } },
    });
    if (error || !data.user || (Array.isArray(data.user.identities) && data.user.identities.length === 0)) {
      return { success: false, error: "Unable to complete registration." };
    }
    if (admin) {
      await admin.from("profiles").upsert(
        {
          id: data.user.id,
          email: cleanEmail,
          full_name: params.fullName,
          role_slug: "reader",
          is_active: true,
          email_verified: false,
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
    }
    return {
      success: true,
      user: {
        id: data.user.id,
        email: cleanEmail,
        fullName: params.fullName,
        roleSlug: "reader",
        isActive: true,
        emailVerified: false,
        createdAt: new Date().toISOString(),
      },
    };
  }

  const existing = readLocalStore().users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { success: false, error: "An account with this email address already exists." };
  }

  const created = mutateLocalStore((draft) => {
    const userRecord = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      fullName: params.fullName.trim(),
      roleSlug: "reader" as const,
      isActive: true,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(params.password),
    };
    draft.users.push(userRecord);
    return userRecord;
  });

  const token = signSessionToken({ userId: created.id, email: created.email, roleSlug: created.roleSlug });
  const { passwordHash: _omit, ...safeProfile } = created;
  void _omit;
  return { success: true, user: safeProfile, token };
}

export async function clearSessionCookies(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(UI_AUTH_COOKIE_NAME);
}

export async function createPasswordResetToken(email: string): Promise<{ token: string | null }> {
  const cleanEmail = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/reset-password`;
      await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    }
    return { token: null };
  }

  const store = readLocalStore();
  const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) return { token: null };

  const token = crypto.randomBytes(24).toString("hex");
  mutateLocalStore((draft) => {
    draft.passwordResetTokens = draft.passwordResetTokens.filter((t) => t.email !== cleanEmail);
    draft.passwordResetTokens.push({
      email: cleanEmail,
      token,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });
  });
  return { token };
}

export async function resetPasswordWithToken(
  input: string | { token?: string; code?: string; tokenHash?: string },
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const params = typeof input === "string" ? { token: input } : input;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { success: false, error: "Auth unavailable." };

    if (params.code) {
      const { error: exchErr } = await supabase.auth.exchangeCodeForSession(params.code);
      if (exchErr) return { success: false, error: exchErr.message };
    } else if (params.tokenHash) {
      const { error: otpErr } = await supabase.auth.verifyOtp({
        type: "recovery",
        token_hash: params.tokenHash,
      });
      if (otpErr) return { success: false, error: otpErr.message };
    } else if (!params.token) {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        return { success: false, error: "Valid recovery link or authenticated session required." };
      }
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  if (!params.token || params.token.length < 6) {
    return { success: false, error: "Invalid or expired password reset token." };
  }

  const result = mutateLocalStore((draft) => {
    const entry = draft.passwordResetTokens.find(
      (t) => t.token === params.token && new Date(t.expiresAt).getTime() > Date.now()
    );
    if (!entry) return { success: false, error: "Invalid or expired password reset token." };
    const user = draft.users.find((u) => u.email.toLowerCase() === entry.email);
    if (!user) return { success: false, error: "Account not found." };
    user.passwordHash = hashPassword(newPassword);
    draft.passwordResetTokens = draft.passwordResetTokens.filter((t) => t.token !== params.token);
    return { success: true };
  });

  return result;
}
