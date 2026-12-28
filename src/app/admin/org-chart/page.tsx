import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getRoleDisplayName } from "@/lib/rbac";
import { canManageUsersAndAudit } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listResearchAreas, listUsersAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

interface DepartmentNode {
  number: string;
  name: string;
  leadTitle: string;
  portalRole: string;
  mandate: string;
  subUnits: string[];
  platformModules: Array<{ label: string; href: string }>;
}

const DIRECTOR_ONE_DEPARTMENTS: DepartmentNode[] = [
  {
    number: "01",
    name: "Department of Strategic Research",
    leadTitle: "Senior Research Fellows / Programme Authors",
    portalRole: "Author (researcher)",
    mandate:
      "Produces original analytical essays, geopolitical assessments, security studies, economic briefings, long-form investigations, and TDD Perspectives.",
    subUnits: [
      "Geopolitics & Diplomacy Desk",
      "National Security & Defence Desk",
      "Economics, Trade & Tech Policy Desk",
      "Historical & Political Thought Desk",
    ],
    platformModules: [
      { label: "Articles & Drafts", href: "/admin/articles" },
      { label: "Media Library", href: "/admin/media" },
    ],
  },
  {
    number: "02",
    name: "Department of Open-Source Intelligence & Data (Intelligence Desk)",
    leadTitle: "OSINT & Data Analysts",
    portalRole: "Editor / Author",
    mandate:
      "Maintains lawful open-source monitoring, verification methodologies, country dossiers, 9 regional hubs, chronological timelines, and statistical datasets.",
    subUnits: [
      "Global Situation Monitor",
      "Country Profiles & Regional Hubs",
      "OSINT Verification & Datasets Unit",
    ],
    platformModules: [
      { label: "Intelligence Desk", href: "/admin/intelligence" },
      { label: "Country Profiles", href: "/admin/countries" },
      { label: "Data & Datasets", href: "/admin/datasets" },
    ],
  },
  {
    number: "03",
    name: "Department of Outreach, Events & External Affairs",
    leadTitle: "Outreach & Events Coordinator",
    portalRole: "Administrator (when delegated)",
    mandate:
      "Leads roundtables, public lectures, media & academic partnerships, external institutional correspondence, and Dispatch Registry reader distribution.",
    subUnits: [
      "Events, Webinars & Roundtables",
      "Dispatch Registry & Briefings",
      "Media & Academic Liaison",
    ],
    platformModules: [
      { label: "Events", href: "/admin/events" },
      { label: "Registrations", href: "/admin/registrations" },
      { label: "Newsletter", href: "/admin/newsletter" },
      { label: "Contact Enquiries", href: "/admin/enquiries" },
    ],
  },
];

const DIRECTOR_TWO_DEPARTMENTS: DepartmentNode[] = [
  {
    number: "04",
    name: "Department of Editorial Standards & Review",
    leadTitle: "Managing / Senior Editors",
    portalRole: "Editor (editor)",
    mandate:
      "Enforces editorial independence, multi-stage peer/editorial review, primary-source verification, citation standards, SEO governance, and final publishing sign-off.",
    subUnits: [
      "Editorial Review Board",
      "Fact-Checking & Citation Desk",
      "Corrections & SEO Standards",
    ],
    platformModules: [
      { label: "Editorial Reviews", href: "/admin/reviews" },
      { label: "SEO Management", href: "/admin/seo" },
    ],
  },
  {
    number: "05",
    name: "Department of Research Programmes & Publications",
    leadTitle: "Programme Leads & Managing Editor",
    portalRole: "Editor / Administrator",
    mandate:
      "Shapes the 10 institutional research programmes, subject taxonomy, and formal Publication Library releases including Monographs, White Papers, and Special Reports.",
    subUnits: [
      "10 Core Research Programmes",
      "Taxonomy (Categories & Tags)",
      "Publication Library & DOI Archive",
    ],
    platformModules: [
      { label: "Publications", href: "/admin/publications" },
      { label: "Research Categories", href: "/admin/categories" },
      { label: "Research Tags", href: "/admin/tags" },
    ],
  },
  {
    number: "06",
    name: "Department of Operations, Governance & Technology",
    leadTitle: "Co-Founder / Operations Administrator",
    portalRole: "Super Admin / Administrator",
    mandate:
      "Governs staff onboarding, role-based access control, contributor profiles, security & audit compliance, privacy/legal frameworks, and platform configuration.",
    subUnits: [
      "Staff Access & RBAC Governance",
      "Contributor Directory & Legal Pages",
      "Platform Security, Audit & Settings",
    ],
    platformModules: [
      { label: "Users & Permissions", href: "/admin/users" },
      { label: "Contributors", href: "/admin/contributors" },
      { label: "Website Pages", href: "/admin/pages" },
      { label: "Audit Logs", href: "/admin/audit-logs" },
      { label: "General Settings", href: "/admin/settings" },
    ],
  },
];

function DepartmentCard({ dept }: { dept: DepartmentNode }) {
  return (
    <div className="border border-[#4A3522] bg-[#EDE7DB] p-4 text-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#4A3522]/40 pb-2">
        <span className="font-bold tracking-wider text-[#4A3522] uppercase">
          Dept. {dept.number}
        </span>
        <span className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
          {dept.portalRole}
        </span>
      </div>
      <h3 className="mt-2.5 text-sm font-bold text-[#111111]">{dept.name}</h3>
      <p className="mt-1 text-[11px] font-semibold text-[#4A3522]">Lead: {dept.leadTitle}</p>
      <p className="mt-2 leading-relaxed text-[#2C1E12]">{dept.mandate}</p>

      <div className="mt-3 border-t border-[#4A3522]/25 pt-2.5">
        <p className="text-[10px] font-bold tracking-wider text-[#4A3522] uppercase">Desks &amp; Units</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-[#111111]">
          {dept.subUnits.map((unit) => (
            <li key={unit}>{unit}</li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#4A3522]/25 pt-2.5">
        {dept.platformModules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className="border border-[#4A3522]/60 bg-[#E4DDD0] px-2 py-0.5 text-[10px] font-bold text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
          >
            {mod.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default async function AdminOrgChartPage() {
  const session = await getCurrentSession();
  if (!session || !canManageUsersAndAudit(session.user.roleSlug)) {
    redirect("/admin");
  }

  const [users, researchAreas] = await Promise.all([
    listUsersAdmin(),
    listResearchAreas(),
  ]);

  const staffUsers = users.filter((u) => u.roleSlug !== "subscriber");
  const roleOrder = ["super_admin", "admin", "editor", "researcher"] as const;
  const roleCounts = roleOrder.map((roleSlug) => ({
    roleSlug,
    label: getRoleDisplayName(roleSlug),
    activeCount: staffUsers.filter((u) => u.roleSlug === roleSlug && u.isActive).length,
    totalCount: staffUsers.filter((u) => u.roleSlug === roleSlug).length,
  }));

  return (
    <div className="space-y-8 text-[#111111]">
      {/* Page Masthead */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-[#4A3522] uppercase">
            Super Admin Governance Architecture
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
            Institutional Organisation Chart
          </h1>
          <p className="mt-1 text-xs text-[#4A3522]">
            Two-Co-Founder structure covering all 6 operational departments, 10 research programmes, and portal RBAC boundaries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/admin/users"
            className="border border-[#4A3522] bg-[#E4DDD0] px-3.5 py-2 font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
          >
            Manage Staff Roles
          </Link>
          <Link
            href="/admin/settings#overview-visibility"
            className="border border-[#2C1E12] bg-[#2C1E12] px-3.5 py-2 font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            Profile Visibility
          </Link>
        </div>
      </div>

      {/* Tier 1: Founding Council */}
      <section aria-label="Organisational hierarchy chart" className="space-y-0">
        <div className="mx-auto max-w-2xl border-2 border-[#2C1E12] bg-[#2C1E12] p-5 text-center text-[#EDE7DB]">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#CFC0A3] uppercase">
            Tier I · Institutional Governance
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-wider uppercase">
            Founding Council — Co-Founder 1 &amp; Co-Founder 2
          </h2>
          <p className="mt-1.5 text-xs text-[#DCD3C4]">
            Joint stewardship of institutional independence, non-partisanship, long-term strategy, senior fellowships, and co-signed TDD Perspectives. Both Co-Founders hold Super Admin portal access.
          </p>
        </div>

        {/* Connector Stem */}
        <div className="mx-auto h-6 w-px bg-[#2C1E12]" aria-hidden="true" />
        <div className="hidden lg:block mx-auto w-1/2 border-t-2 border-[#2C1E12]" aria-hidden="true" />

        {/* Tier 2 & 3: Dual Director Pillars + 6 Departments */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Pillar 1 */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#4A3522] uppercase">
                    Tier II · Executive Pillar A
                  </p>
                  <h2 className="mt-0.5 text-base font-bold tracking-wide text-[#111111] uppercase">
                    Co-Founder / Director 1
                  </h2>
                </div>
                <span className="border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 text-[10px] font-bold text-[#EDE7DB] uppercase">
                  Super Admin
                </span>
              </div>
              <p className="mt-2.5 text-xs font-bold text-[#2C1E12]">
                Portfolio: Research, Intelligence / OSINT &amp; Outreach
              </p>
              <p className="mt-1 text-xs text-[#4A3522]">
                Directs investigative &amp; policy research output, open-source intelligence monitoring, external affairs, media liaison, events, and institutional growth.
              </p>

              <div className="mt-5 space-y-4">
                {DIRECTOR_ONE_DEPARTMENTS.map((dept) => (
                  <DepartmentCard key={dept.number} dept={dept} />
                ))}
              </div>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#4A3522] uppercase">
                    Tier II · Executive Pillar B
                  </p>
                  <h2 className="mt-0.5 text-base font-bold tracking-wide text-[#111111] uppercase">
                    Co-Founder / Director 2
                  </h2>
                </div>
                <span className="border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 text-[10px] font-bold text-[#EDE7DB] uppercase">
                  Super Admin
                </span>
              </div>
              <p className="mt-2.5 text-xs font-bold text-[#2C1E12]">
                Portfolio: Editorial, Research Programmes &amp; Operations
              </p>
              <p className="mt-1 text-xs text-[#4A3522]">
                Directs editorial quality &amp; peer review workflow, long-term research programme architecture, publication releases, staff governance, compliance, and platform security.
              </p>

              <div className="mt-5 space-y-4">
                {DIRECTOR_TWO_DEPARTMENTS.map((dept) => (
                  <DepartmentCard key={dept.number} dept={dept} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Decision Matrix */}
      <section className="border border-[#4A3522] bg-[#E4DDD0] p-6">
        <h2 className="border-b border-[#2C1E12] pb-2.5 text-base font-bold tracking-wider text-[#111111] uppercase">
          Decision &amp; Sign-Off Protocol
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3 text-xs">
          <div className="border border-[#4A3522]/60 bg-[#EDE7DB] p-4">
            <p className="font-bold text-[#111111] uppercase">Director 1 Final Authority</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#2C1E12]">
              <li>Research agenda topics &amp; investigations</li>
              <li>OSINT methodologies &amp; monitor priorities</li>
              <li>Events, roundtables &amp; speaker invitations</li>
              <li>Press outreach &amp; external partnerships</li>
            </ul>
          </div>
          <div className="border border-[#4A3522]/60 bg-[#EDE7DB] p-4">
            <p className="font-bold text-[#111111] uppercase">Director 2 Final Authority</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#2C1E12]">
              <li>Editorial review approval &amp; publication release</li>
              <li>Research programme structure &amp; taxonomy</li>
              <li>Legal policies, security &amp; audit oversight</li>
              <li>Staff onboarding &amp; portal permissions</li>
            </ul>
          </div>
          <div className="border border-[#4A3522]/60 bg-[#EDE7DB] p-4">
            <p className="font-bold text-[#111111] uppercase">Joint Founding Council Sign-Off</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#2C1E12]">
              <li>Official institutional TDD Perspective positions</li>
              <li>Appointing Administrators or Senior Fellows</li>
              <li>Launching new programmes or legal entities</li>
              <li>Major external funding or collaboration terms</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Live Roster + 10 Research Programmes */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#4A3522] bg-[#E4DDD0] p-6">
          <div className="flex items-center justify-between border-b border-[#2C1E12] pb-2.5">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Active Staff &amp; Role Headcount
            </h2>
            <Link href="/admin/users" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              Users &amp; Permissions →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            {roleCounts.map((rc) => (
              <div key={rc.roleSlug} className="border border-[#4A3522]/50 bg-[#EDE7DB] p-3">
                <p className="text-[10px] font-bold tracking-wider text-[#4A3522] uppercase">{rc.label}</p>
                <p className="mt-1 text-xl font-bold text-[#111111]">{rc.activeCount}</p>
                <p className="text-[10px] text-[#4A3522]">{rc.totalCount} total</p>
              </div>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto border border-[#4A3522]/50 bg-[#EDE7DB]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2C1E12] text-[#EDE7DB] uppercase">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A3522]/25">
                {staffUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-2 font-bold">{u.fullName}</td>
                    <td className="px-3 py-2">{getRoleDisplayName(u.roleSlug)}</td>
                    <td className="px-3 py-2 text-[#4A3522]">{u.title || "—"}</td>
                    <td className="px-3 py-2">{u.isActive ? "Active" : "Inactive"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 border border-[#4A3522] bg-[#E4DDD0] p-6">
          <div className="flex items-center justify-between border-b border-[#2C1E12] pb-2.5">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Research Programmes ({researchAreas.length})
            </h2>
            <Link href="/research" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              Public Archive →
            </Link>
          </div>
          <ol className="mt-3 divide-y divide-[#4A3522]/25 text-xs">
            {researchAreas.map((area, idx) => (
              <li key={area.id} className="flex items-baseline gap-2.5 py-2">
                <span className="w-5 shrink-0 font-bold text-[#4A3522]">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                <span className="font-medium text-[#111111]">{area.name}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
