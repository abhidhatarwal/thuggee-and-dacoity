import { normalizeRoleSlug } from "./rbac";
import type { PrimaryRoleSlug, RoleSlug } from "./types";

export interface DepartmentSenderSpec {
  id: string;
  email: string;
  displayName: string;
  department: string;
  allowedRoles: PrimaryRoleSlug[];
}

export const DEPARTMENT_SENDERS: DepartmentSenderSpec[] = [
  {
    id: "ceo",
    email: "ceo@thetdd.org",
    displayName: "TDD Chief Executive Officer",
    department: "Founding Council · CEO",
    allowedRoles: ["ceo", "coo"],
  },
  {
    id: "coo",
    email: "coo@thetdd.org",
    displayName: "TDD Chief Operating Officer",
    department: "Founding Council · COO",
    allowedRoles: ["ceo", "coo"],
  },
  {
    id: "operations",
    email: "operations@thetdd.org",
    displayName: "TDD Operations Desk",
    department: "Department of Operations & Governance",
    allowedRoles: ["ceo", "coo", "operations"],
  },
  {
    id: "research",
    email: "research@thetdd.org",
    displayName: "TDD Research & OSINT Desk",
    department: "Department of Research & OSINT",
    allowedRoles: ["ceo", "coo", "research"],
  },
  {
    id: "outreach",
    email: "outreach@thetdd.org",
    displayName: "TDD Outreach & Events",
    department: "Department of Outreach & Events",
    allowedRoles: ["ceo", "coo", "outreach"],
  },
  {
    id: "publications",
    email: "publication@thetdd.org",
    displayName: "TDD Publications Desk",
    department: "Department of Editorial & Publications",
    allowedRoles: ["ceo", "coo", "publications"],
  },
  {
    id: "editor",
    email: "editor@thetdd.org",
    displayName: "TDD Editorial Board",
    department: "Editorial Desk",
    allowedRoles: ["ceo", "coo", "publications", "editor"],
  },
  {
    id: "contact",
    email: "contact@thetdd.org",
    displayName: "TDD General Desk",
    department: "Institutional Secretariat",
    allowedRoles: ["ceo", "coo", "operations", "outreach"],
  },
  {
    id: "media",
    email: "media@thetdd.org",
    displayName: "TDD Press & Media Desk",
    department: "Outreach & Media Relations",
    allowedRoles: ["ceo", "coo", "outreach"],
  },
];

export function getAllowedDepartmentSenders(role: RoleSlug | null | undefined): DepartmentSenderSpec[] {
  if (!role) return [];
  const normalized = normalizeRoleSlug(role);
  return DEPARTMENT_SENDERS.filter((s) => s.allowedRoles.includes(normalized));
}

export function findAuthorizedSender(
  role: RoleSlug | null | undefined,
  fromEmail: string
): DepartmentSenderSpec | null {
  const clean = fromEmail.trim().toLowerCase();
  return getAllowedDepartmentSenders(role).find((s) => s.email === clean) ?? null;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseEmailRecipientList(rawInputs: string[]): {
  valid: string[];
  invalid: string[];
} {
  const seen = new Set<string>();
  const valid: string[] = [];
  const invalid: string[] = [];

  for (const chunk of rawInputs) {
    const tokens = chunk
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    for (const token of tokens) {
      if (seen.has(token)) continue;
      seen.add(token);
      if (SIMPLE_EMAIL_REGEX.test(token) && token.length <= 254) {
        valid.push(token);
      } else {
        invalid.push(token);
      }
    }
  }

  return { valid, invalid };
}

export interface ContactDeskRoute {
  email: string;
  deskLabel: string;
}

export function getContactDeskInfo(category: string): ContactDeskRoute {
  switch (category) {
    case "Media Enquiries":
      return { email: "media@thetdd.org", deskLabel: "Outreach · Media Desk" };
    case "Guest Contributions":
      return { email: "publication@thetdd.org", deskLabel: "Editorial & Publications Desk" };
    case "Internship Applications":
      return { email: "operations@thetdd.org", deskLabel: "Operations Desk" };
    case "Research Collaboration":
      return { email: "research@thetdd.org", deskLabel: "Research & OSINT Desk" };
    case "Academic Partnerships":
    case "Event Invitations":
    case "General Enquiries":
    case "Other":
    default:
      return { email: "outreach@thetdd.org", deskLabel: "Outreach & Events Desk" };
  }
}

export function getContactNotificationRecipient(category: string): string {
  return getContactDeskInfo(category).email;
}
