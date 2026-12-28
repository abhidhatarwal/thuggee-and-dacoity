"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Mail, RefreshCw, RotateCcw, Search, Send } from "lucide-react";
import {
  ALL_PRIMARY_ROLES,
  canActorAssignRole,
  canResetCredentialsAndOnboard,
  getDefaultDesignationEmail,
  getRoleDisplayName,
  normalizeRoleSlug,
} from "@/lib/rbac";
import type { OnboardingStatus, PrimaryRoleSlug, RoleSlug, UserProfile } from "@/lib/types";

const ROLE_DEFAULT_METADATA: Record<PrimaryRoleSlug, { title: string; department: string }> = {
  super_admin: { title: "Super Administrator", department: "Platform Governance & Security" },
  ceo: { title: "Chief Executive Officer", department: "Founding Council · Director 1" },
  coo: { title: "Chief Operating Officer", department: "Founding Council · Director 2" },
  operations: { title: "Operations Chief", department: "Department of Operations & Governance" },
  research: { title: "Research Chief", department: "Department of Research & OSINT" },
  outreach: { title: "Outreach Chief", department: "Department of Outreach & Events" },
  publications: { title: "Publications Chief", department: "Department of Editorial, Programmes & Publications" },
  editor: { title: "Editor", department: "Editorial Desk" },
  author: { title: "Author", department: "Research & Editorial Contributors" },
  reader: { title: "Reader", department: "Public Reader Account" },
};

function generateClientPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%";
  const all = upper + lower + digits + symbols;
  const arr = new Uint32Array(14);
  crypto.getRandomValues(arr);
  const chars = [
    upper[arr[0] % upper.length],
    lower[arr[1] % lower.length],
    digits[arr[2] % digits.length],
    symbols[arr[3] % symbols.length],
  ];
  for (let i = 4; i < 14; i++) {
    chars.push(all[arr[i] % all.length]);
  }
  return chars.join("");
}

export function UsersAdminClient({ users, actorRole }: { users: UserProfile[]; actorRole: RoleSlug }) {
  const router = useRouter();
  const personalEmailInputRef = useRef<HTMLInputElement | null>(null);
  const isSuperAdmin = canResetCredentialsAndOnboard(actorRole);
  const assignableRoles = ALL_PRIMARY_ROLES.filter((r) => canActorAssignRole(actorRole, r));
  const canCreateAny = assignableRoles.length > 0;

  const initialRole: PrimaryRoleSlug = assignableRoles.includes("ceo")
    ? "ceo"
    : (assignableRoles[0] ?? "author");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Onboarding / Create User Form
  const [personalEmail, setPersonalEmail] = useState("");
  const [email, setEmail] = useState(
    isSuperAdmin ? getDefaultDesignationEmail(initialRole) : ""
  );
  const [fullName, setFullName] = useState("");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>(initialRole);
  const [title, setTitle] = useState(
    isSuperAdmin ? ROLE_DEFAULT_METADATA[initialRole].title : ""
  );
  const [department, setDepartment] = useState(
    isSuperAdmin ? ROLE_DEFAULT_METADATA[initialRole].department : ""
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [includeTempPasswordInEmail, setIncludeTempPasswordInEmail] = useState(true);

  const [busy, setBusy] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<{
    loginEmail: string;
    deliveredTo: string;
    password: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const roleCounts = useMemo(() => {
    const counts: Record<PrimaryRoleSlug, number> = {
      super_admin: 0,
      ceo: 0,
      coo: 0,
      operations: 0,
      research: 0,
      outreach: 0,
      publications: 0,
      editor: 0,
      author: 0,
      reader: 0,
    };
    for (const u of users) {
      const key = normalizeRoleSlug(u.roleSlug);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const nRole = normalizeRoleSlug(u.roleSlug);
      const onb: OnboardingStatus = u.onboardingStatus ?? "completed";
      if (roleFilter !== "all" && nRole !== roleFilter) return false;
      if (statusFilter !== "all" && onb !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.personalEmail ?? "").toLowerCase().includes(q) ||
        (u.department ?? "").toLowerCase().includes(q) ||
        (u.phoneNumber ?? "").toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const applyRoleDefaults = (targetRole: PrimaryRoleSlug) => {
    const meta = ROLE_DEFAULT_METADATA[targetRole];
    setRoleSlug(targetRole);
    setEmail(getDefaultDesignationEmail(targetRole));
    setTitle(meta.title);
    setDepartment(meta.department);
  };

  const selectRoleForOnboarding = (targetRole: PrimaryRoleSlug) => {
    applyRoleDefaults(targetRole);
    setSendEmail(true);
    setIncludeTempPasswordInEmail(true);
    setMsg(null);
    personalEmailInputRef.current?.focus();
    personalEmailInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSaveOrOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setIssuedCredentials(null);
    setBusy(true);
    try {
      if (isSuperAdmin) {
        const res = await fetch("/api/admin/users/onboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email || undefined,
            personalEmail: personalEmail || undefined,
            fullName,
            roleSlug,
            title,
            department,
            phoneNumber,
            password: password || undefined,
            sendEmail,
            includeTempPasswordInEmail,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          temporaryPassword?: string;
          deliveredTo?: string;
          emailStatus?: string;
          user?: UserProfile;
        };
        if (!res.ok || !data.user) {
          setMsg(data.error || "Unable to onboard user.");
          return;
        }
        if (data.temporaryPassword) {
          setIssuedCredentials({
            loginEmail: data.user.email,
            deliveredTo: data.deliveredTo || data.user.email,
            password: data.temporaryPassword,
          });
        }
        setMsg(
          data.emailStatus === "sent"
            ? `Onboarded ${data.user.fullName} (${data.user.email}) and sent credentials to ${data.deliveredTo || data.user.email}.`
            : `Onboarded ${data.user.fullName} (${data.user.email}) and generated temporary credentials.`
        );
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, fullName, roleSlug, title, department, phoneNumber, isActive: true, password }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setMsg(data.error || "Unable to save user.");
          return;
        }
        setMsg("User account saved.");
      }

      setPersonalEmail("");
      setFullName("");
      setPhoneNumber("");
      setPassword("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const sendOnboardingToExistingUser = async (u: UserProfile) => {
    setMsg(null);
    setIssuedCredentials(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: u.email,
          personalEmail: u.personalEmail,
          fullName: u.fullName,
          roleSlug: normalizeRoleSlug(u.roleSlug),
          title: u.title,
          department: u.department,
          phoneNumber: u.phoneNumber,
          sendEmail: true,
          includeTempPasswordInEmail: true,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        temporaryPassword?: string;
        deliveredTo?: string;
        emailStatus?: string;
      };
      if (!res.ok) {
        setMsg(data.error || "Unable to send onboarding email.");
        return;
      }
      if (data.temporaryPassword) {
        setIssuedCredentials({
          loginEmail: u.email,
          deliveredTo: data.deliveredTo || u.personalEmail || u.email,
          password: data.temporaryPassword,
        });
      }
      setMsg(
        data.emailStatus === "sent"
          ? `Onboarding email dispatched to ${data.deliveredTo || u.personalEmail || u.email}.`
          : `Onboarding invitation recorded for ${u.email}.`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleResetAllOnboarding = async () => {
    setMsg(null);
    setIssuedCredentials(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/reset-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "remove_non_super_admin" }),
      });
      const data = (await res.json()) as { error?: string; affectedCount?: number };
      if (!res.ok) {
        setMsg(data.error || "Unable to reset onboarding profiles.");
        return;
      }
      setConfirmResetAll(false);
      setMsg(`Reset complete. Removed ${data.affectedCount ?? 0} non-Super-Admin profile(s).`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async (u: UserProfile, nextRole: RoleSlug) => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        roleSlug: nextRole,
        title: u.title,
        isActive: u.isActive,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Permission denied.");
      return;
    }
    setMsg(`Updated ${u.fullName} to ${getRoleDisplayName(nextRole)}.`);
    router.refresh();
  };

  const toggleActive = async (u: UserProfile) => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        roleSlug: u.roleSlug,
        title: u.title,
        isActive: !u.isActive,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Permission denied.");
      return;
    }
    setMsg(`${u.fullName} marked ${!u.isActive ? "Active" : "Inactive"}.`);
    router.refresh();
  };

  const quickResetCredentials = async (u: UserProfile) => {
    setMsg(null);
    setIssuedCredentials(null);
    const res = await fetch(`/api/admin/users/${u.id}/reset-credentials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sendEmail: true, requirePasswordChange: true }),
    });
    const data = (await res.json()) as {
      error?: string;
      temporaryPassword?: string;
      deliveredTo?: string;
      emailStatus?: string;
    };
    if (!res.ok) {
      setMsg(data.error || "Unable to reset credentials.");
      return;
    }
    if (data.temporaryPassword) {
      setIssuedCredentials({
        loginEmail: u.email,
        deliveredTo: data.deliveredTo || u.personalEmail || u.email,
        password: data.temporaryPassword,
      });
    }
    setMsg(
      data.emailStatus === "sent"
        ? `Credentials reset for ${u.email} and emailed to ${data.deliveredTo || u.personalEmail || u.email}.`
        : `Temporary password generated for ${u.email}.`
    );
    router.refresh();
  };

  const copyCreds = async () => {
    if (!issuedCredentials) return;
    try {
      await navigator.clipboard.writeText(
        `Login Email: ${issuedCredentials.loginEmail}\nPassword: ${issuedCredentials.password}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">Users &amp; Permissions</h1>

        {isSuperAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            {!confirmResetAll ? (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex items-center gap-1.5 border border-[#7A1F1F] bg-[#EDE7DB] px-3 py-1.5 text-[11px] font-bold text-[#4A1212] uppercase hover:bg-[#F2DFDB]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Non-Super-Admin Profiles
              </button>
            ) : (
              <div className="flex items-center gap-2 border border-[#7A1F1F] bg-[#F2DFDB] px-3 py-1.5 text-xs">
                <span className="font-bold text-[#4A1212]">Keep Super Admin only?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleResetAllOnboarding()}
                  className="border border-[#7A1F1F] bg-[#7A1F1F] px-2.5 py-0.5 text-[11px] font-bold text-[#EDE7DB] uppercase"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-0.5 text-[11px] font-bold uppercase"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Issued Credentials Banner */}
      {issuedCredentials && (
        <div className="border-2 border-[#2C1E12] bg-[#EDE7DB] p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[#111111]">
              Issued Credentials (Shown Once)
            </span>
            <button
              type="button"
              onClick={copyCreds}
              className="inline-flex items-center gap-1 border border-[#4A3522] bg-[#E4DDD0] px-2.5 py-1 text-[11px] font-bold uppercase hover:bg-[#DCD3C4]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="break-all">
            <strong>Login Email:</strong> {issuedCredentials.loginEmail} · <strong>Password:</strong>{" "}
            <code className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-0.5 font-mono font-bold">
              {issuedCredentials.password}
            </code>
            {issuedCredentials.deliveredTo !== issuedCredentials.loginEmail && (
              <> · <strong>Onboarding Sent To:</strong> {issuedCredentials.deliveredTo}</>
            )}
          </p>
        </div>
      )}

      {/* Per-Profile Email Onboarding Slots (Super Admin) */}
      {isSuperAdmin && (
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-4 sm:p-5 space-y-3">
          <h2 className="border-b border-[#2C1E12] pb-2 text-sm font-bold tracking-wider text-[#111111] uppercase">
            Email Onboarding by Profile
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {ALL_PRIMARY_ROLES.map((r) => {
              const count = roleCounts[r] ?? 0;
              return (
                <div
                  key={r}
                  className="flex flex-col justify-between gap-2 border border-[#4A3522]/70 bg-[#EDE7DB] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#111111] uppercase">{getRoleDisplayName(r)}</p>
                    <p className="mt-0.5 text-[10px] text-[#4A3522] truncate">{getDefaultDesignationEmail(r)}</p>
                    <p className="mt-0.5 text-[11px] text-[#2C1E12]">
                      {count === 0 ? "Pending onboarding" : `${count} active`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectRoleForOnboarding(r)}
                    className="inline-flex w-full items-center justify-center gap-1 border border-[#2C1E12] bg-[#E4DDD0] px-2.5 py-1.5 text-[10px] font-bold uppercase text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
                  >
                    <Mail className="h-3 w-3" /> Send Email Onboarding
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Super Admin Onboarding / Operations User Form */}
      {canCreateAny && (
        <form onSubmit={handleSaveOrOnboard} className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6 space-y-4">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider text-[#111111] uppercase">
            {isSuperAdmin ? "Onboard User & Issue Credentials" : "Create / Update User"}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {isSuperAdmin && (
              <input
                ref={personalEmailInputRef}
                required
                type="email"
                placeholder="Personal Email (Send Onboarding To) *"
                value={personalEmail}
                onChange={(e) => setPersonalEmail(e.target.value)}
                className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            )}
            <input
              required
              type="email"
              placeholder={isSuperAdmin ? "Official Login Email (@thetdd.online) *" : "Email *"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-semibold"
            />
            <input
              required
              placeholder="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
            <select
              value={normalizeRoleSlug(roleSlug)}
              onChange={(e) => {
                const next = e.target.value as PrimaryRoleSlug;
                if (isSuperAdmin) {
                  applyRoleDefaults(next);
                } else {
                  setRoleSlug(next);
                }
              }}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-semibold uppercase"
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>
                  {getRoleDisplayName(r)}
                </option>
              ))}
            </select>
            <input
              placeholder="Title / Designation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
            <input
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
            {!isSuperAdmin && (
              <input
                type="tel"
                placeholder="Phone Number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
              />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-12 items-center">
            <div className="sm:col-span-5 flex gap-2">
              <input
                type="text"
                minLength={10}
                placeholder={isSuperAdmin ? "Temporary Password (blank = auto-generate)" : "Initial Password (10+ chars)"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 min-w-0 border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-mono"
              />
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => setPassword(generateClientPassword())}
                  className="inline-flex shrink-0 items-center gap-1 border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-[11px] font-bold uppercase hover:bg-[#DCD3C4]"
                >
                  <RefreshCw className="h-3 w-3" /> Generate
                </button>
              )}
            </div>

            {isSuperAdmin && (
              <div className="sm:col-span-4 flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
                  Send onboarding email
                </label>
                {sendEmail && (
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={includeTempPasswordInEmail}
                      onChange={(e) => setIncludeTempPasswordInEmail(e.target.checked)}
                    />
                    Include password
                  </label>
                )}
              </div>
            )}

            <div className={isSuperAdmin ? "sm:col-span-3 flex justify-end" : "sm:col-span-7 flex justify-end"}>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
              >
                {isSuperAdmin && <Mail className="h-3.5 w-3.5" />}
                {busy
                  ? "Saving..."
                  : isSuperAdmin
                    ? "Onboard & Issue Credentials"
                    : "Create / Update User"}
              </button>
            </div>
          </div>

          {msg && (
            <p role="status" className="text-xs font-bold text-[#111111]">
              {msg}
            </p>
          )}
        </form>
      )}

      {!canCreateAny && msg && (
        <p role="status" className="border border-[#4A3522] bg-[#E4DDD0] p-3 text-xs font-bold text-[#111111]">
          {msg}
        </p>
      )}

      {/* Search & Filter Strip */}
      <div className="flex flex-wrap items-center gap-3 border border-[#4A3522] bg-[#E4DDD0] p-3">
        <div className="relative flex-1 min-w-52">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#4A3522]" />
          <input
            type="search"
            placeholder="Search users by name, email, department, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-[#4A3522] bg-[#EDE7DB] py-1.5 pl-8 pr-3 text-xs"
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-1.5 text-xs font-semibold uppercase"
        >
          <option value="all">All Roles ({users.length})</option>
          {ALL_PRIMARY_ROLES.map((r) => (
            <option key={r} value={r}>
              {getRoleDisplayName(r)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by onboarding status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-1.5 text-xs font-semibold uppercase"
        >
          <option value="all">All Onboarding</option>
          <option value="completed">Completed</option>
          <option value="invited">Invited</option>
          <option value="in_progress">In Progress</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Directory List — Clickable Names open Profile Page */}
      <div className="border border-[#4A3522] bg-[#E4DDD0] divide-y divide-[#4A3522]/25">
        {filteredUsers.length === 0 ? (
          <p className="p-5 text-xs text-[#4A3522]">No matching user accounts.</p>
        ) : (
          filteredUsers.map((u) => {
            const canManageRow = canActorAssignRole(actorRole, u.roleSlug);
            const normalizedUserRole = normalizeRoleSlug(u.roleSlug);
            const onboarding = u.onboardingStatus ?? "completed";
            return (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="font-bold text-[#111111] underline hover:text-[#4A3522]"
                    >
                      {u.fullName}
                    </Link>
                    <span className="border border-[#4A3522]/60 bg-[#EDE7DB] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#2C1E12]">
                      {onboarding.replace(/_/g, " ")}
                    </span>
                    {u.mustChangePassword && (
                      <span className="border border-[#2C1E12] bg-[#DCD3C4] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#111111]">
                        Password Reset Pending
                      </span>
                    )}
                    {!u.isActive && (
                      <span className="border border-[#7A1F1F] bg-[#F2DFDB] px-1.5 py-0.5 text-[10px] text-[#4A1212] uppercase">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-[#4A3522] truncate">
                    Login: {u.email}
                    {u.personalEmail ? ` · Personal: ${u.personalEmail}` : ""}
                    {u.department ? ` · ${u.department}` : ""}
                    {u.phoneNumber ? ` · ${u.phoneNumber}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/users/${u.id}`}
                    className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
                  >
                    Profile
                  </Link>

                  {isSuperAdmin && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void sendOnboardingToExistingUser(u)}
                        className="inline-flex items-center gap-1 border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
                      >
                        <Send className="h-3 w-3" /> Send Onboarding
                      </button>
                      <button
                        type="button"
                        onClick={() => void quickResetCredentials(u)}
                        className="inline-flex items-center gap-1 border border-[#2C1E12] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
                      >
                        <KeyRound className="h-3 w-3" /> Reset Password
                      </button>
                    </>
                  )}

                  {canManageRow ? (
                    <>
                      <select
                        aria-label={`Role for ${u.fullName}`}
                        value={normalizedUserRole}
                        onChange={(e) => changeRole(u, e.target.value as RoleSlug)}
                        className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-xs font-bold uppercase"
                      >
                        {assignableRoles.map((r) => (
                          <option key={r} value={r}>
                            {getRoleDisplayName(r)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </>
                  ) : (
                    <span className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#4A3522] uppercase">
                      {getRoleDisplayName(u.roleSlug)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
