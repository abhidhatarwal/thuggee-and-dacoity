"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { getRolePortalVisibility, type PortalVisibilityMap } from "@/lib/portal-visibility";
import { canAccessAdminModule, getRoleDisplayName, getRolePortalLabel, type AdminModuleKey } from "@/lib/rbac";
import type { UserProfile } from "@/lib/types";
import { SignOutButton } from "../auth/SignOutButton";
import { TddLogo } from "../ui/TddLogo";

interface WorkspaceTab {
  label: string;
  href: string;
  moduleKey: AdminModuleKey;
}

interface WorkspaceDef {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tabs: WorkspaceTab[];
}

const ADMIN_WORKSPACES: WorkspaceDef[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    tabs: [{ label: "Overview", href: "/admin", moduleKey: "overview" }],
  },
  {
    id: "articles",
    label: "Articles & Editorial",
    icon: FileText,
    tabs: [
      { label: "Articles", href: "/admin/articles", moduleKey: "articles" },
      { label: "Review Queue", href: "/admin/reviews", moduleKey: "reviews" },
      { label: "Categories", href: "/admin/categories", moduleKey: "categories" },
      { label: "Tags", href: "/admin/tags", moduleKey: "tags" },
      { label: "SEO", href: "/admin/seo", moduleKey: "seo" },
    ],
  },
  {
    id: "publications",
    label: "Publications",
    icon: BookOpen,
    tabs: [{ label: "Publications", href: "/admin/publications", moduleKey: "publications" }],
  },
  {
    id: "intelligence",
    label: "Intelligence & Data",
    icon: Compass,
    tabs: [
      { label: "Monitor & OSINT", href: "/admin/intelligence", moduleKey: "intelligence" },
      { label: "Country Profiles", href: "/admin/countries", moduleKey: "countries" },
      { label: "Datasets", href: "/admin/datasets", moduleKey: "datasets" },
    ],
  },
  {
    id: "outreach",
    label: "Events & Outreach",
    icon: Calendar,
    tabs: [
      { label: "Events", href: "/admin/events", moduleKey: "events" },
      { label: "Registrations", href: "/admin/registrations", moduleKey: "registrations" },
      { label: "Contact Enquiries", href: "/admin/enquiries", moduleKey: "enquiries" },
      { label: "Dispatch Registry", href: "/admin/newsletter", moduleKey: "newsletter" },
    ],
  },
  {
    id: "email",
    label: "Email Dispatch",
    icon: Mail,
    tabs: [{ label: "Email Dispatch", href: "/admin/email", moduleKey: "email" }],
  },
  {
    id: "media",
    label: "Media Library",
    icon: ImageIcon,
    tabs: [{ label: "Media Library", href: "/admin/media", moduleKey: "media" }],
  },
  {
    id: "team",
    label: "Team & Org Chart",
    icon: Users,
    tabs: [
      { label: "Users & Permissions", href: "/admin/users", moduleKey: "users" },
      { label: "Contributors", href: "/admin/contributors", moduleKey: "contributors" },
      { label: "Organisation Chart", href: "/admin/org-chart", moduleKey: "org-chart" },
    ],
  },
  {
    id: "governance",
    label: "Site & Governance",
    icon: Settings,
    tabs: [
      { label: "General Settings", href: "/admin/settings", moduleKey: "settings" },
      { label: "Website Pages", href: "/admin/pages", moduleKey: "pages" },
      { label: "Navigation", href: "/admin/navigation", moduleKey: "navigation" },
      { label: "Analytics", href: "/admin/analytics", moduleKey: "analytics" },
      { label: "Audit Logs", href: "/admin/audit-logs", moduleKey: "audit-logs" },
    ],
  },
];

function pathMatchesTab(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  user,
  portalVisibility,
  children,
}: {
  user: UserProfile;
  mode?: "supabase" | "local_store";
  portalVisibility?: PortalVisibilityMap;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleVisibility = getRolePortalVisibility(user.roleSlug, portalVisibility);
  const hiddenSet = new Set(roleVisibility.hiddenPages);

  const visibleWorkspaces = ADMIN_WORKSPACES.map((ws) => ({
    ...ws,
    visibleTabs: ws.tabs.filter(
      (tab) => canAccessAdminModule(user.roleSlug, tab.moduleKey) && !hiddenSet.has(tab.href)
    ),
  })).filter((ws) => ws.visibleTabs.length > 0);

  const activeWorkspace = visibleWorkspaces.find((ws) =>
    ws.tabs.some((tab) => pathMatchesTab(pathname, tab.href))
  );

  const isRouteHidden =
    pathname !== "/admin" &&
    pathname !== "/admin/settings" &&
    roleVisibility.hiddenPages.some((href) => pathname?.startsWith(href));

  return (
    <div className="admin-ui h-screen w-full overflow-hidden flex bg-[#EDE7DB] text-[#111111]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 h-full w-64 shrink-0 flex-col bg-[#E4DDD0] text-[#111111] border-r border-[#2C1E12] transition-transform lg:static lg:flex lg:translate-x-0 ${
          sidebarOpen ? "flex translate-x-0" : "hidden -translate-x-full"
        }`}
      >
        <div className="shrink-0 flex items-center justify-between border-b border-[#4A3522]/45 px-4 py-4">
          <Link href="/admin">
            <TddLogo variant="light" compact />
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#2C1E12]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 border-b border-[#4A3522]/45 px-4 py-3 text-xs">
          <p className="font-bold text-[#111111] truncate">{user.fullName}</p>
          <p className="font-label-meta mt-0.5 text-[10px] font-bold tracking-widest text-[#4A3522] uppercase">
            {getRoleDisplayName(user.roleSlug)}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-0.5" aria-label="Admin Modules">
          {visibleWorkspaces.map((ws) => {
            const Icon = ws.icon;
            const landingHref = ws.visibleTabs[0]?.href ?? "/admin";
            const active = activeWorkspace?.id === ws.id;
            return (
              <Link
                key={ws.id}
                href={landingHref}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 border-b border-[#4A3522]/20 px-3 py-2.5 text-xs transition-colors ${
                  active
                    ? "bg-[#2C1E12] text-[#EDE7DB] font-bold"
                    : "text-[#2C1E12] font-medium hover:bg-[#DCD3C4] hover:text-[#111111]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{ws.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 mt-auto border-t border-[#4A3522]/45 p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-bold text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
          >
            View Public Site <ExternalLink className="h-3 w-3" />
          </Link>
          <div className="flex justify-center">
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] bg-[#EDE7DB] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="shrink-0 border border-[#4A3522] bg-[#E4DDD0] p-1.5 text-[#111111] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-label-meta truncate text-xs font-bold tracking-wider text-[#111111] uppercase">
              TDD Institutional Portal
            </span>
          </div>
          <span className="shrink-0 border border-[#4A3522] bg-[#E4DDD0] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#2C1E12]">
            {getRolePortalLabel(user.roleSlug)}
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {!isRouteHidden && activeWorkspace && activeWorkspace.visibleTabs.length > 1 && (
            <nav
              aria-label="Workspace Sections"
              className="mb-6 flex flex-wrap gap-1.5 border-b border-[#2C1E12] pb-3"
            >
              {activeWorkspace.visibleTabs.map((tab) => {
                const isTabActive = pathMatchesTab(pathname, tab.href);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`border px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                      isTabActive
                        ? "border-[#2C1E12] bg-[#2C1E12] text-[#EDE7DB]"
                        : "border-[#4A3522]/60 bg-[#E4DDD0] text-[#111111] hover:bg-[#DCD3C4]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {isRouteHidden ? (
            <div className="border border-[#4A3522] bg-[#E4DDD0] p-6 text-xs text-[#111111]">
              <h2 className="text-base font-bold uppercase tracking-wider">Section Hidden</h2>
              <p className="mt-2 text-[#4A3522]">
                This portal section has been hidden for the {getRoleDisplayName(user.roleSlug)} profile by an administrator.
              </p>
              <Link
                href="/admin"
                className="mt-4 inline-block border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
              >
                Return to Overview
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
