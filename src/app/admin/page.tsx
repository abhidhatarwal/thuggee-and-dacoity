import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRolePortalVisibility } from "@/lib/portal-visibility";
import {
  canAccessAdminModule,
  canApproveOrPublishArticle,
  type AdminModuleKey,
} from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import {
  getAdminOverviewMetrics,
  getAnalyticsSummaryAdmin,
  getSiteSettings,
} from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const settings = await getSiteSettings();
  const roleVisibility = getRolePortalVisibility(session.user.roleSlug, settings.portalVisibility);
  const { overviewSections, hiddenPages } = roleVisibility;
  const hiddenSet = new Set(hiddenPages);
  const canAccessArticles = canAccessAdminModule(session.user.roleSlug, "articles");
  const canViewAnalytics = canAccessAdminModule(session.user.roleSlug, "analytics");
  const canViewEnquiries = canAccessAdminModule(session.user.roleSlug, "enquiries");
  const isEditorialApprover = canApproveOrPublishArticle(session.user.roleSlug);

  const [metrics, analytics] = await Promise.all([
    getAdminOverviewMetrics(session.user),
    overviewSections.activitySummary ? getAnalyticsSummaryAdmin() : Promise.resolve(null),
  ]);

  const allCards: Array<{ label: string; value: number; href: string; moduleKey: AdminModuleKey }> = [
    { label: "Published Articles", value: metrics.publishedArticles, href: "/admin/articles", moduleKey: "articles" },
    { label: "Research Papers", value: metrics.totalPublications, href: "/admin/publications", moduleKey: "publications" },
    { label: "Active Contributors", value: metrics.totalContributors, href: "/admin/contributors", moduleKey: "contributors" },
    { label: "Dispatch Subscribers", value: metrics.activeSubscribers, href: "/admin/newsletter", moduleKey: "newsletter" },
    { label: "Publication Downloads", value: metrics.totalDownloads, href: "/admin/publications", moduleKey: "publications" },
    { label: "Contact Enquiries", value: metrics.totalEnquiries, href: "/admin/enquiries", moduleKey: "enquiries" },
    { label: "Upcoming Events", value: metrics.upcomingEvents, href: "/admin/events", moduleKey: "events" },
    { label: "Pending Reviews", value: metrics.pendingReviews, href: "/admin/reviews", moduleKey: "reviews" },
  ];
  const cards = allCards.filter(
    (card) =>
      canAccessAdminModule(session.user.roleSlug, card.moduleKey) &&
      !hiddenSet.has(card.href)
  );

  const allQuickActions: Array<{ label: string; href: string; moduleKey: AdminModuleKey }> = [
    { label: "Articles & Editorial", href: "/admin/articles", moduleKey: "articles" },
    { label: "Publications", href: "/admin/publications", moduleKey: "publications" },
    { label: "Intelligence & Data", href: "/admin/intelligence", moduleKey: "intelligence" },
    { label: "Events & Outreach", href: "/admin/events", moduleKey: "events" },
    { label: "Email Dispatch", href: "/admin/email", moduleKey: "email" },
    { label: "Team & Org Chart", href: "/admin/users", moduleKey: "users" },
    { label: "Site & Governance", href: "/admin/settings", moduleKey: "settings" },
  ];
  const quickActions = allQuickActions.filter(
    (item) => canAccessAdminModule(session.user.roleSlug, item.moduleKey) && !hiddenSet.has(item.href)
  );

  const showManuscripts = overviewSections.recentManuscripts && canAccessArticles;
  const showSideColumn = overviewSections.operationalActions || overviewSections.activitySummary;

  return (
    <div className="space-y-6 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-3">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
          Institutional Overview
        </h1>
      </div>

      {/* Archival Ledger Metrics */}
      {overviewSections.metricsGrid && cards.length > 0 && (
        <div
          data-overview-section="metricsGrid"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {cards.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="flex flex-col justify-between border border-[#4A3522] bg-[#E4DDD0] p-4 sm:p-5 transition-colors hover:border-[#111111] hover:bg-[#DCD3C4]"
            >
              <p className="text-[11px] font-bold tracking-wider text-[#4A3522] uppercase">
                {c.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-[#111111] leading-none">{c.value}</p>
            </Link>
          ))}
        </div>
      )}

      {(showManuscripts || showSideColumn) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Manuscripts */}
          {showManuscripts && (
            <div
              data-overview-section="recentManuscripts"
              className={`${showSideColumn ? "lg:col-span-7" : "lg:col-span-12"} min-w-0 border border-[#4A3522] bg-[#E4DDD0] p-4 sm:p-6`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wider text-[#111111] uppercase">
                  {isEditorialApprover ? "Recent Manuscripts" : "My Manuscripts"}
                </h2>
                <Link href="/admin/articles" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
                  Manage All →
                </Link>
              </div>
              {metrics.recentArticles.length === 0 ? (
                <p className="mt-4 text-xs text-[#4A3522]">No manuscripts yet.</p>
              ) : (
                <div className="mt-3 divide-y divide-[#4A3522]/25">
                  {metrics.recentArticles.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/articles/${a.id}`} className="font-bold text-[#111111] hover:underline truncate block">
                          {a.title}
                        </Link>
                        <p className="text-[#4A3522] truncate">
                          {a.categoryName} · {formatInstitutionalDate(a.updatedAt)}
                        </p>
                      </div>
                      <span className="shrink-0 border border-[#4A3522] bg-[#EDE7DB] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                        {a.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Desks & Activity */}
          {showSideColumn && (
            <div className={`${showManuscripts ? "lg:col-span-5" : "lg:col-span-12"} min-w-0 space-y-6`}>
              {overviewSections.operationalActions && (
                <div
                  data-overview-section="operationalActions"
                  className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6"
                >
                  <h2 className="border-b border-[#2C1E12] pb-3 text-sm sm:text-base font-bold tracking-wider text-[#111111] uppercase">
                    Operational Actions
                  </h2>
                  {quickActions.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A3522]">No modules available.</p>
                  ) : (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {quickActions.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center justify-between gap-2 border border-[#4A3522]/60 bg-[#EDE7DB] px-3 py-2.5 text-xs font-bold text-[#111111] hover:border-[#111111] hover:bg-[#DCD3C4]"
                        >
                          <span className="truncate">{item.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4A3522]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {overviewSections.activitySummary && analytics && (
                <div
                  data-overview-section="activitySummary"
                  className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-[#2C1E12] pb-3">
                    <h2 className="text-sm sm:text-base font-bold tracking-wider text-[#111111] uppercase">
                      Activity Summary
                    </h2>
                    {canViewAnalytics && !hiddenSet.has("/admin/analytics") && (
                      <Link
                        href="/admin/analytics"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#4A3522] underline hover:text-[#111111]"
                      >
                        Analytics <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Page Views</p>
                      <p className="mt-1 text-xl font-bold text-[#111111]">{analytics.totalPageViews}</p>
                    </div>
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Article Reads</p>
                      <p className="mt-1 text-xl font-bold text-[#111111]">{analytics.totalArticleViews}</p>
                    </div>
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Search Queries</p>
                      <p className="mt-1 text-xl font-bold text-[#111111]">{analytics.totalSearches}</p>
                    </div>
                    {canViewEnquiries && (
                      <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                        <p className="text-[#4A3522]">Open Enquiries</p>
                        <p className="mt-1 text-xl font-bold text-[#111111]">{metrics.openEnquiries}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
