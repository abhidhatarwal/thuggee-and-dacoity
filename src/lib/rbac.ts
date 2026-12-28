import type { ArticleStatus, PrimaryRoleSlug, RoleSlug } from "./types";

export const PRIMARY_STAFF_ROLES: Array<Exclude<PrimaryRoleSlug, "reader">> = [
  "super_admin",
  "ceo",
  "coo",
  "operations",
  "research",
  "outreach",
  "publications",
  "editor",
  "author",
];

export const ROLE_DESIGNATION_EMAILS: Record<PrimaryRoleSlug, string> = {
  super_admin: "superadmin@thetdd.online",
  ceo: "ceo@thetdd.online",
  coo: "coo@thetdd.online",
  operations: "operations@thetdd.online",
  research: "research@thetdd.online",
  outreach: "outreach@thetdd.online",
  publications: "publication@thetdd.online",
  editor: "editor@thetdd.online",
  author: "author@thetdd.online",
  reader: "reader@thetdd.online",
};

export function getDefaultDesignationEmail(role: RoleSlug | null | undefined): string {
  return ROLE_DESIGNATION_EMAILS[normalizeRoleSlug(role)];
}

export const ALL_PRIMARY_ROLES: PrimaryRoleSlug[] = [...PRIMARY_STAFF_ROLES, "reader"];

export type AdminModuleKey =
  | "overview"
  | "articles"
  | "reviews"
  | "publications"
  | "categories"
  | "tags"
  | "contributors"
  | "intelligence"
  | "countries"
  | "datasets"
  | "events"
  | "registrations"
  | "newsletter"
  | "enquiries"
  | "email"
  | "media"
  | "users"
  | "pages"
  | "navigation"
  | "seo"
  | "analytics"
  | "audit-logs"
  | "org-chart"
  | "settings";

export const ROLE_HIERARCHY: Record<RoleSlug, number> = {
  super_admin: 110,
  ceo: 100,
  coo: 100,
  operations: 80,
  admin: 80,
  research: 70,
  outreach: 70,
  publications: 70,
  editor: 60,
  author: 40,
  researcher: 40,
  reader: 10,
  subscriber: 10,
};

export function normalizeRoleSlug(role: RoleSlug | null | undefined): PrimaryRoleSlug {
  switch (role) {
    case "super_admin":
      return "super_admin";
    case "ceo":
      return "ceo";
    case "coo":
      return "coo";
    case "operations":
    case "admin":
      return "operations";
    case "research":
      return "research";
    case "outreach":
      return "outreach";
    case "publications":
      return "publications";
    case "editor":
      return "editor";
    case "author":
    case "researcher":
      return "author";
    case "reader":
    case "subscriber":
    default:
      return "reader";
  }
}

export function getRoleDisplayName(role: RoleSlug | null | undefined): string {
  switch (normalizeRoleSlug(role)) {
    case "super_admin":
      return "Super Admin";
    case "ceo":
      return "CEO";
    case "coo":
      return "COO";
    case "operations":
      return "Operations";
    case "research":
      return "Research Chief";
    case "outreach":
      return "Outreach Chief";
    case "publications":
      return "Publications Chief";
    case "editor":
      return "Editor";
    case "author":
      return "Author";
    case "reader":
    default:
      return "Reader";
  }
}

export function getRolePortalLabel(role: RoleSlug | null | undefined): string {
  switch (normalizeRoleSlug(role)) {
    case "super_admin":
      return "Super Admin Portal";
    case "ceo":
      return "CEO Portal";
    case "coo":
      return "COO Portal";
    case "operations":
      return "Operations Portal";
    case "research":
      return "Research Chief Portal";
    case "outreach":
      return "Outreach Chief Portal";
    case "publications":
      return "Publications Chief Portal";
    case "editor":
      return "Editor Portal";
    case "author":
      return "Author Portal";
    case "reader":
    default:
      return "Reader Account";
  }
}

const ALL_STAFF: PrimaryRoleSlug[] = [
  "super_admin",
  "ceo",
  "coo",
  "operations",
  "research",
  "outreach",
  "publications",
  "editor",
  "author",
];

// Each of the 10 roles is strictly independent with role-scoped access
export const MODULE_ALLOWED_ROLES: Record<AdminModuleKey, PrimaryRoleSlug[]> = {
  overview: ALL_STAFF,
  articles: ["super_admin", "ceo", "coo", "research", "publications", "editor", "author"],
  reviews: ["super_admin", "ceo", "coo", "research", "publications", "editor", "author"],
  publications: ["super_admin", "ceo", "coo", "publications"],
  categories: ["super_admin", "ceo", "coo", "publications", "editor"],
  tags: ["super_admin", "ceo", "coo", "publications", "editor"],
  contributors: ["super_admin", "ceo", "coo", "operations"],
  intelligence: ["super_admin", "ceo", "coo", "research", "editor"],
  countries: ["super_admin", "ceo", "coo", "research", "editor"],
  datasets: ["super_admin", "ceo", "coo", "research", "editor"],
  events: ["super_admin", "ceo", "coo", "outreach"],
  registrations: ["super_admin", "ceo", "coo", "outreach"],
  newsletter: ["super_admin", "ceo", "coo", "outreach"],
  enquiries: ["super_admin", "ceo", "coo", "outreach"],
  email: ["super_admin", "ceo", "coo", "operations", "research", "outreach", "publications", "editor"],
  media: ALL_STAFF,
  users: ["super_admin", "ceo", "coo", "operations"],
  pages: ["super_admin", "ceo", "coo", "operations"],
  navigation: ["super_admin", "ceo", "coo", "operations"],
  seo: ["super_admin", "ceo", "coo", "publications", "editor"],
  analytics: ["super_admin", "ceo", "coo", "operations"],
  "audit-logs": ["super_admin"],
  "org-chart": ["super_admin", "ceo", "coo"],
  settings: ["super_admin", "operations"],
};

export function canAccessAdminModule(role: RoleSlug | null | undefined, moduleKey: AdminModuleKey): boolean {
  if (!role) return false;
  const normalized = normalizeRoleSlug(role);
  return MODULE_ALLOWED_ROLES[moduleKey].includes(normalized);
}

export function isSuperAdminRole(role: RoleSlug | null | undefined): boolean {
  if (!role) return false;
  return normalizeRoleSlug(role) === "super_admin";
}

export function isExecutiveRole(role: RoleSlug | null | undefined): boolean {
  if (!role) return false;
  const n = normalizeRoleSlug(role);
  return n === "super_admin" || n === "ceo" || n === "coo";
}

export function isAuthorRole(role: RoleSlug | null | undefined): boolean {
  if (!role) return false;
  return normalizeRoleSlug(role) === "author";
}

export function isReaderRole(role: RoleSlug | null | undefined): boolean {
  if (!role) return true;
  return normalizeRoleSlug(role) === "reader";
}

export function hasMinimumRole(userRole: RoleSlug | null | undefined, requiredRole: RoleSlug): boolean {
  if (!userRole) return false;
  return (ROLE_HIERARCHY[userRole] ?? 0) >= ROLE_HIERARCHY[requiredRole];
}

export function isStaffRole(role: RoleSlug | null | undefined): boolean {
  return Boolean(role && !isReaderRole(role));
}

export function canAccessAdminDashboard(role: RoleSlug | null | undefined): boolean {
  return isStaffRole(role);
}

export function canApproveOrPublishArticle(role: RoleSlug | null | undefined): boolean {
  if (!role) return false;
  const n = normalizeRoleSlug(role);
  return n === "super_admin" || n === "ceo" || n === "coo" || n === "research" || n === "publications" || n === "editor";
}

export function canManageSiteAdministration(role: RoleSlug | null | undefined): boolean {
  return canAccessAdminModule(role, "settings");
}

export function canManageEditorialMembers(role: RoleSlug | null | undefined): boolean {
  return canAccessAdminModule(role, "users");
}

export function canResetCredentialsAndOnboard(role: RoleSlug | null | undefined): boolean {
  return isSuperAdminRole(role);
}

export function canActorAssignRole(actorRole: RoleSlug, targetRole: RoleSlug): boolean {
  const actor = normalizeRoleSlug(actorRole);
  const target = normalizeRoleSlug(targetRole);
  if (actor === "super_admin") return true;
  if (actor === "operations") {
    return (
      target === "research" ||
      target === "outreach" ||
      target === "publications" ||
      target === "editor" ||
      target === "author" ||
      target === "reader"
    );
  }
  return false;
}

export function canActorEditProfile(actorRole: RoleSlug, targetRole: RoleSlug): boolean {
  const actor = normalizeRoleSlug(actorRole);
  if (actor === "super_admin") return true;
  return canActorAssignRole(actorRole, targetRole);
}

export function canManageUsersAndAudit(role: RoleSlug | null | undefined): boolean {
  return isSuperAdminRole(role);
}

export function canTransitionArticleStatus(
  role: RoleSlug,
  fromStatus: ArticleStatus,
  toStatus: ArticleStatus
): { allowed: boolean; reason?: string } {
  const normalized = normalizeRoleSlug(role);
  if (fromStatus === toStatus) {
    return isStaffRole(normalized) && canAccessAdminModule(normalized, "articles")
      ? { allowed: true }
      : { allowed: false, reason: "Insufficient permissions to modify editorial articles." };
  }

  if (normalized === "reader") {
    return { allowed: false, reason: "Readers cannot modify editorial articles." };
  }

  if (!canAccessAdminModule(normalized, "articles")) {
    return { allowed: false, reason: "This role does not manage editorial manuscripts." };
  }

  if (normalized === "author") {
    const allowedFrom: ArticleStatus[] = ["draft", "revision_required"];
    const allowedTo: ArticleStatus[] = ["draft", "submitted_for_review"];
    if (!allowedFrom.includes(fromStatus) || !allowedTo.includes(toStatus)) {
      return {
        allowed: false,
        reason: "Authors may only edit drafts/revisions and submit them for editorial review.",
      };
    }
    return { allowed: true };
  }

  if (canApproveOrPublishArticle(normalized)) {
    return { allowed: true };
  }

  return { allowed: false, reason: "Insufficient permissions for workflow transition." };
}
