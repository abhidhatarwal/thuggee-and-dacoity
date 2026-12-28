"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Mail, UserCheck } from "lucide-react";
import { ALL_PRIMARY_ROLES, getRoleDisplayName, normalizeRoleSlug } from "@/lib/rbac";
import type { OnboardingStatus, RoleSlug, UserProfile } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

interface ProfileFormProps {
  profile: UserProfile;
  mode: "self" | "admin";
  canEdit?: boolean;
  isSuperAdmin?: boolean;
  assignableRoles?: RoleSlug[];
  backHref?: string;
}

export function ProfileFormClient({
  profile,
  mode,
  canEdit = true,
  isSuperAdmin = false,
  assignableRoles = ALL_PRIMARY_ROLES,
  backHref,
}: ProfileFormProps) {
  const router = useRouter();
  const isSelf = mode === "self";

  const [fullName, setFullName] = useState(profile.fullName);
  const [personalEmail, setPersonalEmail] = useState(profile.personalEmail ?? "");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>(normalizeRoleSlug(profile.roleSlug));
  const [title, setTitle] = useState(profile.title ?? "");
  const [department, setDepartment] = useState(profile.department ?? "");
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber ?? "");
  const [alternatePhone, setAlternatePhone] = useState(profile.alternatePhone ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [timezone, setTimezone] = useState(profile.timezone ?? "");
  const [organisation, setOrganisation] = useState(profile.organisation ?? "");
  const [qualifications, setQualifications] = useState(profile.qualifications ?? "");
  const [expertiseAreas, setExpertiseAreas] = useState(profile.expertiseAreas ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl ?? "");
  const [emergencyContactName, setEmergencyContactName] = useState(profile.emergencyContactName ?? "");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(profile.emergencyContactPhone ?? "");
  const [isActive, setIsActive] = useState(profile.isActive);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus>(
    profile.onboardingStatus ?? "pending"
  );
  const [mustChangePassword, setMustChangePassword] = useState(Boolean(profile.mustChangePassword));

  // Self password rotation
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Super Admin credential controls
  const [customResetPassword, setCustomResetPassword] = useState("");
  const [sendResetEmail, setSendResetEmail] = useState(true);
  const [requireChangeOnReset, setRequireChangeOnReset] = useState(true);
  const [issuedTempPassword, setIssuedTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [saving, setSaving] = useState(false);
  const [credBusy, setCredBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const saveProfile = async (markOnboardingComplete = false) => {
    setFeedback(null);
    if (isSelf && newPassword && newPassword !== confirmPassword) {
      setFeedback({ ok: false, text: "Passwords do not match." });
      return;
    }
    if (isSelf && markOnboardingComplete && mustChangePassword && !newPassword) {
      setFeedback({ ok: false, text: "Please set a new personal password to complete onboarding." });
      return;
    }
    if (isSelf && markOnboardingComplete && phoneNumber.trim().length < 6) {
      setFeedback({ ok: false, text: "Primary phone number is required to complete onboarding." });
      return;
    }

    setSaving(true);
    try {
      const endpoint = isSelf ? "/api/profile" : `/api/admin/users/${profile.id}`;
      const payload = isSelf
        ? {
            fullName,
            personalEmail,
            title,
            department,
            phoneNumber,
            alternatePhone,
            location,
            timezone,
            organisation,
            qualifications,
            expertiseAreas,
            bio,
            linkedinUrl,
            websiteUrl,
            emergencyContactName,
            emergencyContactPhone,
            completeOnboarding: markOnboardingComplete,
            newPassword: newPassword || undefined,
          }
        : {
            fullName,
            personalEmail,
            roleSlug,
            title,
            department,
            phoneNumber,
            alternatePhone,
            location,
            timezone,
            organisation,
            qualifications,
            expertiseAreas,
            bio,
            linkedinUrl,
            websiteUrl,
            emergencyContactName,
            emergencyContactPhone,
            isActive,
            onboardingStatus,
            mustChangePassword,
          };

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; user?: UserProfile };
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Unable to save profile." });
        return;
      }
      if (data.user) {
        setOnboardingStatus(data.user.onboardingStatus ?? onboardingStatus);
        setMustChangePassword(Boolean(data.user.mustChangePassword));
      }
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        ok: true,
        text: markOnboardingComplete ? "Onboarding completed and profile saved." : "Profile updated.",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleResetCredentials = async () => {
    setFeedback(null);
    setIssuedTempPassword(null);
    setCredBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${profile.id}/reset-credentials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPassword: customResetPassword.trim() || undefined,
          sendEmail: sendResetEmail,
          requirePasswordChange: requireChangeOnReset,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        temporaryPassword?: string;
        emailStatus?: string;
        user?: UserProfile;
      };
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Unable to reset credentials." });
        return;
      }
      if (data.user) {
        setMustChangePassword(Boolean(data.user.mustChangePassword));
      }
      setIssuedTempPassword(data.temporaryPassword ?? null);
      setCustomResetPassword("");
      setFeedback({
        ok: true,
        text:
          data.emailStatus === "sent"
            ? "Credentials reset and emailed to user."
            : "Temporary credentials generated and saved.",
      });
      router.refresh();
    } finally {
      setCredBusy(false);
    }
  };

  const handleSendOnboardingInvite = async () => {
    setFeedback(null);
    setIssuedTempPassword(null);
    setCredBusy(true);
    try {
      const res = await fetch("/api/admin/users/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
          email: profile.email,
          personalEmail: personalEmail || undefined,
          fullName,
          roleSlug,
          title,
          department,
          phoneNumber,
          sendEmail: true,
          includeTempPasswordInEmail: true,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        temporaryPassword?: string;
        emailStatus?: string;
        user?: UserProfile;
      };
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Unable to dispatch onboarding invitation." });
        return;
      }
      setOnboardingStatus("invited");
      setMustChangePassword(true);
      setIssuedTempPassword(data.temporaryPassword ?? null);
      setFeedback({
        ok: true,
        text:
          data.emailStatus === "sent"
            ? "Onboarding invitation and credentials emailed."
            : "Onboarding invitation recorded with temporary credentials.",
      });
      router.refresh();
    } finally {
      setCredBusy(false);
    }
  };

  const copyPassword = async () => {
    if (!issuedTempPassword) return;
    try {
      await navigator.clipboard.writeText(issuedTempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const disabled = !isSelf && !canEdit;

  return (
    <div className="space-y-6 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div className="space-y-1">
          {backHref && (
            <Link
              href={backHref}
              className="inline-block text-xs font-bold text-[#4A3522] underline hover:text-[#111111]"
            >
              ← Users &amp; Permissions
            </Link>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
            {isSelf ? "My Profile & Onboarding" : profile.fullName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
          <span className="border border-[#2C1E12] bg-[#2C1E12] px-3 py-1 text-[#EDE7DB]">
            {getRoleDisplayName(roleSlug)}
          </span>
          <span className="border border-[#4A3522] bg-[#E4DDD0] px-3 py-1 text-[#111111]">
            Onboarding: {onboardingStatus.replace(/_/g, " ")}
          </span>
          {!isActive && (
            <span className="border border-[#7A1F1F] bg-[#F2DFDB] px-3 py-1 text-[#4A1212]">
              Inactive
            </span>
          )}
        </div>
      </div>

      {isSelf && (onboardingStatus !== "completed" || mustChangePassword) && (
        <div className="border border-[#2C1E12] bg-[#E4DDD0] p-4 text-xs flex flex-wrap items-center gap-3">
          <UserCheck className="h-4 w-4 text-[#2C1E12] shrink-0" />
          <span className="font-bold">
            {mustChangePassword
              ? "Action Required: Set your personal password and complete required onboarding details below."
              : "Action Required: Complete your primary phone number and profile fields, then click Save & Complete Onboarding."}
          </span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`border p-3 text-xs font-bold ${
            feedback.ok
              ? "border-[#2C1E12] bg-[#E4DDD0] text-[#111111]"
              : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {issuedTempPassword && (
        <div className="border-2 border-[#2C1E12] bg-[#EDE7DB] p-4 space-y-2 text-xs">
          <p className="font-bold uppercase tracking-wider text-[#111111]">
            Issued Temporary Password (Shown Once)
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <code className="border border-[#4A3522] bg-[#E4DDD0] px-3 py-1.5 font-mono text-sm font-bold text-[#111111]">
              {issuedTempPassword}
            </code>
            <button
              type="button"
              onClick={copyPassword}
              className="inline-flex items-center gap-1.5 border border-[#4A3522] bg-[#E4DDD0] px-3 py-1.5 font-bold uppercase hover:bg-[#DCD3C4]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* Super Admin Credentials & Onboarding Controls */}
      {!isSelf && isSuperAdmin && (
        <section className="border border-[#2C1E12] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
            Credentials &amp; Onboarding
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Custom password (or leave blank to generate)"
              value={customResetPassword}
              onChange={(e) => setCustomResetPassword(e.target.value)}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs sm:col-span-2"
            />
            <button
              type="button"
              disabled={credBusy}
              onClick={handleResetCredentials}
              className="inline-flex items-center justify-center gap-1.5 border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {credBusy ? "Processing..." : "Generate & Reset Credentials"}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sendResetEmail}
                  onChange={(e) => setSendResetEmail(e.target.checked)}
                />
                Email credentials to {personalEmail || profile.email}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={requireChangeOnReset}
                  onChange={(e) => setRequireChangeOnReset(e.target.checked)}
                />
                Require password change on next sign-in
              </label>
            </div>
            <button
              type="button"
              disabled={credBusy}
              onClick={handleSendOnboardingInvite}
              className="inline-flex items-center gap-1.5 border border-[#4A3522] bg-[#EDE7DB] px-3.5 py-2 text-xs font-bold uppercase hover:bg-[#DCD3C4]"
            >
              <Mail className="h-3.5 w-3.5" /> Send Onboarding Email
            </button>
          </div>
        </section>
      )}

      {/* Main Profile Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void saveProfile(false);
        }}
        className="space-y-6"
      >
        {/* Account & Role Metadata */}
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
            Identity &amp; Role
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <div>
              <label className="block font-bold uppercase text-[#111111]">Official Login Email</label>
              <input
                disabled
                value={profile.email}
                className="mt-1 w-full border border-[#4A3522]/50 bg-[#DCD3C4] px-3 py-2 text-xs text-[#2C1E12]"
              />
            </div>
            <div>
              <label htmlFor="prof-personal-email" className="block font-bold uppercase text-[#111111]">
                Personal Email
              </label>
              <input
                id="prof-personal-email"
                type="email"
                disabled={disabled}
                value={personalEmail}
                onChange={(e) => setPersonalEmail(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-fullname" className="block font-bold uppercase text-[#111111]">
                Full Name *
              </label>
              <input
                id="prof-fullname"
                required
                disabled={disabled}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-role" className="block font-bold uppercase text-[#111111]">
                Role
              </label>
              {!isSelf && canEdit ? (
                <select
                  id="prof-role"
                  value={normalizeRoleSlug(roleSlug)}
                  onChange={(e) => setRoleSlug(e.target.value as RoleSlug)}
                  className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-bold uppercase"
                >
                  {assignableRoles.map((r) => (
                    <option key={r} value={r}>
                      {getRoleDisplayName(r)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="prof-role"
                  disabled
                  value={getRoleDisplayName(roleSlug)}
                  className="mt-1 w-full border border-[#4A3522]/50 bg-[#DCD3C4] px-3 py-2 text-xs font-bold uppercase"
                />
              )}
            </div>
            <div>
              <label htmlFor="prof-title" className="block font-bold uppercase text-[#111111]">
                Designation / Title
              </label>
              <input
                id="prof-title"
                disabled={disabled}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-dept" className="block font-bold uppercase text-[#111111]">
                Department / Desk
              </label>
              <input
                id="prof-dept"
                disabled={disabled}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-org" className="block font-bold uppercase text-[#111111]">
                Organisation / Affiliation
              </label>
              <input
                id="prof-org"
                disabled={disabled}
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
          </div>

          {!isSelf && canEdit && (
            <div className="flex flex-wrap items-center gap-6 border-t border-[#4A3522]/30 pt-3 text-xs">
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Account Active
              </label>
              <div className="flex items-center gap-2">
                <label htmlFor="prof-onboard-status" className="font-bold uppercase">
                  Onboarding Status:
                </label>
                <select
                  id="prof-onboard-status"
                  value={onboardingStatus}
                  onChange={(e) => setOnboardingStatus(e.target.value as OnboardingStatus)}
                  className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-xs font-bold uppercase"
                >
                  <option value="pending">Pending</option>
                  <option value="invited">Invited</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              {isSuperAdmin && (
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={mustChangePassword}
                    onChange={(e) => setMustChangePassword(e.target.checked)}
                  />
                  Must Change Password
                </label>
              )}
            </div>
          )}
        </section>

        {/* Contact & Location */}
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
            Contact &amp; Location
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div>
              <label htmlFor="prof-phone" className="block font-bold uppercase text-[#111111]">
                Primary Phone *
              </label>
              <input
                id="prof-phone"
                type="tel"
                disabled={disabled}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-alt-phone" className="block font-bold uppercase text-[#111111]">
                Alternate / Desk Phone
              </label>
              <input
                id="prof-alt-phone"
                type="tel"
                disabled={disabled}
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-location" className="block font-bold uppercase text-[#111111]">
                City &amp; Country
              </label>
              <input
                id="prof-location"
                disabled={disabled}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-tz" className="block font-bold uppercase text-[#111111]">
                Timezone
              </label>
              <input
                id="prof-tz"
                disabled={disabled}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="Asia/Kolkata / UTC"
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>

        {/* Academic & Background */}
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
            Background &amp; Links
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label htmlFor="prof-qual" className="block font-bold uppercase text-[#111111]">
                Qualifications
              </label>
              <input
                id="prof-qual"
                disabled={disabled}
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-expertise" className="block font-bold uppercase text-[#111111]">
                Areas of Expertise
              </label>
              <input
                id="prof-expertise"
                disabled={disabled}
                value={expertiseAreas}
                onChange={(e) => setExpertiseAreas(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-linkedin" className="block font-bold uppercase text-[#111111]">
                LinkedIn URL
              </label>
              <input
                id="prof-linkedin"
                type="url"
                disabled={disabled}
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-web" className="block font-bold uppercase text-[#111111]">
                Website URL
              </label>
              <input
                id="prof-web"
                type="url"
                disabled={disabled}
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prof-bio" className="block font-bold uppercase text-[#111111]">
                Biography
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                disabled={disabled}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>

        {/* Emergency Contact */}
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
            Emergency Contact
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label htmlFor="prof-emg-name" className="block font-bold uppercase text-[#111111]">
                Emergency Contact Name
              </label>
              <input
                id="prof-emg-name"
                disabled={disabled}
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prof-emg-phone" className="block font-bold uppercase text-[#111111]">
                Emergency Contact Phone
              </label>
              <input
                id="prof-emg-phone"
                type="tel"
                disabled={disabled}
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>

        {/* Self Password Update */}
        {isSelf && (
          <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
            <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider uppercase">
              Password Security
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label htmlFor="prof-new-pw" className="block font-bold uppercase text-[#111111]">
                  New Password
                </label>
                <input
                  id="prof-new-pw"
                  type="password"
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="prof-conf-pw" className="block font-bold uppercase text-[#111111]">
                  Confirm New Password
                </label>
                <input
                  id="prof-conf-pw"
                  type="password"
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>
        )}

        {/* Record Timestamps */}
        <div className="flex flex-wrap gap-6 text-[11px] text-[#4A3522]">
          <span>Created: {formatInstitutionalDate(profile.createdAt)}</span>
          <span>Last Sign-In: {profile.lastLoginAt ? formatInstitutionalDate(profile.lastLoginAt) : "Never"}</span>
          <span>
            Onboarding Completed:{" "}
            {profile.onboardingCompletedAt ? formatInstitutionalDate(profile.onboardingCompletedAt) : "Pending"}
          </span>
        </div>

        {(isSelf || canEdit) && (
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="border border-[#2C1E12] bg-[#2C1E12] px-6 py-2.5 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
            {isSelf && onboardingStatus !== "completed" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveProfile(true)}
                className="border border-[#4A3522] bg-[#E4DDD0] px-6 py-2.5 text-xs font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
              >
                Save &amp; Complete Onboarding
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
