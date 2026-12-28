import { canAccessAdminModule, normalizeRoleSlug, type AdminModuleKey } from "./rbac";
import type { PrimaryRoleSlug, RoleSlug } from "./types";

export type StaffRoleKey = Exclude<PrimaryRoleSlug, "reader">;

export type OverviewSectionKey =
  | "metricsGrid"
  | "recentManuscripts"
  | "operationalActions"
  | "activitySummary";

export interface RolePortalVisibilityConfig {
  overviewSections: Record<OverviewSectionKey, boolean>;
  hiddenPages: string[];
}

export type PortalVisibilityMap = Record<StaffRoleKey, RolePortalVisibilityConfig>;

export const STAFF_ROLE_KEYS: StaffRoleKey[] = [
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

export const OVERVIEW_SECTION_DEFINITIONS: Array<{
  key: OverviewSectionKey;
  label: string;
  description: string;
}> = [
  {
    key: "metricsGrid",
    label: "Metrics Summary Grid",
    description: "Top counter cards relevant to each department's operational scope.",
  },
  {
    key: "recentManuscripts",
    label: "Recent Manuscripts",
    description: "List of latest drafts and published research manuscripts.",
  },
  {
    key: "operationalActions",
    label: "Operational Actions",
    description: "Quick shortcut links to permitted editorial and management tools.",
  },
  {
    key: "activitySummary",
    label: "Activity Summary",
    description: "Site-wide page views, article reads, search queries, and open enquiries.",
  },
];

export const PORTAL_NAV_DEFINITIONS: Array<{
  label: string;
  href: string;
  moduleKey: AdminModuleKey;
}> = [
  { label: "Overview", href: "/admin", moduleKey: "overview" },
  { label: "Articles", href: "/admin/articles", moduleKey: "articles" },
  { label: "Editorial Reviews", href: "/admin/reviews", moduleKey: "reviews" },
  { label: "Publications", href: "/admin/publications", moduleKey: "publications" },
  { label: "Research Categories", href: "/admin/categories", moduleKey: "categories" },
  { label: "Research Tags", href: "/admin/tags", moduleKey: "tags" },
  { label: "Contributors", href: "/admin/contributors", moduleKey: "contributors" },
  { label: "Intelligence Desk", href: "/admin/intelligence", moduleKey: "intelligence" },
  { label: "Country Profiles", href: "/admin/countries", moduleKey: "countries" },
  { label: "Data & Datasets", href: "/admin/datasets", moduleKey: "datasets" },
  { label: "Events", href: "/admin/events", moduleKey: "events" },
  { label: "Registrations", href: "/admin/registrations", moduleKey: "registrations" },
  { label: "Newsletter", href: "/admin/newsletter", moduleKey: "newsletter" },
  { label: "Contact Enquiries", href: "/admin/enquiries", moduleKey: "enquiries" },
  { label: "Email Dispatch", href: "/admin/email", moduleKey: "email" },
  { label: "Media Library", href: "/admin/media", moduleKey: "media" },
  { label: "Users & Permissions", href: "/admin/users", moduleKey: "users" },
  { label: "Website Pages", href: "/admin/pages", moduleKey: "pages" },
  { label: "Navigation", href: "/admin/navigation", moduleKey: "navigation" },
  { label: "SEO Management", href: "/admin/seo", moduleKey: "seo" },
  { label: "Analytics", href: "/admin/analytics", moduleKey: "analytics" },
  { label: "Audit Logs", href: "/admin/audit-logs", moduleKey: "audit-logs" },
  { label: "Organisation Chart", href: "/admin/org-chart", moduleKey: "org-chart" },
  { label: "General Settings", href: "/admin/settings", moduleKey: "settings" },
];

export const DEFAULT_PORTAL_VISIBILITY: PortalVisibilityMap = {
  super_admin: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  ceo: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  coo: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  operations: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: false,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  research: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
  outreach: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: false,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  publications: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
  editor: {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
  author: {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
};

export function normalizePortalVisibility(raw: unknown): PortalVisibilityMap {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<
    Record<StaffRoleKey | "admin" | "researcher", Partial<RolePortalVisibilityConfig>>
  >;
  const result = {} as PortalVisibilityMap;

  const fallbackSource: Record<StaffRoleKey, Partial<RolePortalVisibilityConfig> | undefined> = {
    super_admin: input.super_admin,
    ceo: input.ceo,
    coo: input.coo,
    operations: input.operations ?? input.admin,
    research: input.research ?? input.editor,
    outreach: input.outreach ?? input.admin,
    publications: input.publications ?? input.editor,
    editor: input.editor,
    author: input.author ?? input.researcher,
  };

  for (const roleKey of STAFF_ROLE_KEYS) {
    const defaults = DEFAULT_PORTAL_VISIBILITY[roleKey];
    const roleRaw = fallbackSource[roleKey];
    const rawSections = (roleRaw?.overviewSections ?? {}) as Partial<Record<OverviewSectionKey, unknown>>;
    const rawHidden = Array.isArray(roleRaw?.hiddenPages) ? roleRaw.hiddenPages : defaults.hiddenPages;

    const validHrefs = new Set(
      PORTAL_NAV_DEFINITIONS.filter((n) => canAccessAdminModule(roleKey, n.moduleKey)).map((n) => n.href)
    );
    const isSuper = roleKey === "super_admin";
    const hiddenPages = Array.from(
      new Set(
        rawHidden.filter(
          (href): href is string =>
            typeof href === "string" &&
            validHrefs.has(href) &&
            href !== "/admin" &&
            !(isSuper && (href === "/admin/settings" || href === "/admin/users"))
        )
      )
    );

    result[roleKey] = {
      overviewSections: {
        metricsGrid:
          typeof rawSections.metricsGrid === "boolean"
            ? rawSections.metricsGrid
            : defaults.overviewSections.metricsGrid,
        recentManuscripts:
          typeof rawSections.recentManuscripts === "boolean"
            ? rawSections.recentManuscripts
            : defaults.overviewSections.recentManuscripts,
        operationalActions:
          typeof rawSections.operationalActions === "boolean"
            ? rawSections.operationalActions
            : defaults.overviewSections.operationalActions,
        activitySummary:
          typeof rawSections.activitySummary === "boolean"
            ? rawSections.activitySummary
            : defaults.overviewSections.activitySummary,
      },
      hiddenPages,
    };
  }

  return result;
}

export function getRolePortalVisibility(
  roleSlug: RoleSlug,
  portalVisibility?: PortalVisibilityMap | null
): RolePortalVisibilityConfig {
  const normalized = normalizePortalVisibility(portalVisibility);
  const key = normalizeRoleSlug(roleSlug);
  if (key !== "reader") {
    return normalized[key];
  }
  return {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: false,
      operationalActions: false,
      activitySummary: false,
    },
    hiddenPages: PORTAL_NAV_DEFINITIONS.map((n) => n.href),
  };
}
