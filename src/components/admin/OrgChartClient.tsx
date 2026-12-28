"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { getRoleDisplayName } from "@/lib/rbac";
import type { ResearchArea, RoleSlug, UserProfile } from "@/lib/types";

interface PositionRoleDetail {
  title: string;
  portalRole: "Super Admin" | "Administrator" | "Editor" | "Author";
  reportsTo: string;
  summary: string;
  responsibilities: string[];
}

interface DepartmentOrgSpec {
  number: string;
  name: string;
  shortName: string;
  headPosition: string;
  mandate: string;
  portalModules: Array<{ label: string; href: string }>;
  positions: PositionRoleDetail[];
}

const DIRECTOR_ONE_DEPTS: DepartmentOrgSpec[] = [
  {
    number: "01",
    name: "Department of Strategic Research",
    shortName: "Strategic Research",
    headPosition: "Director 1 (Interim Lead) / Research Director",
    mandate:
      "Produces independent research essays, geopolitical analyses, security studies, economic briefings, and long-form investigations.",
    portalModules: [
      { label: "Articles & Drafts", href: "/admin/articles" },
      { label: "Media Library", href: "/admin/media" },
    ],
    positions: [
      {
        title: "Research Director",
        portalRole: "Editor",
        reportsTo: "Co-Founder / Director 1",
        summary: "Leads thematic research quality across all core research desks and mentors fellows.",
        responsibilities: [
          "Defines quarterly research priorities with Director 1",
          "Reviews analytical methodology and hypothesis framing",
          "Leads flagship institutional TDD Perspectives",
        ],
      },
      {
        title: "Senior Research Fellow",
        portalRole: "Author",
        reportsTo: "Research Director / Director 1",
        summary: "Produces flagship strategic papers, monographs, and deep multi-part investigations.",
        responsibilities: [
          "Authors major policy briefs and research papers",
          "Peer-advises junior researchers and fellows",
          "Represents TDD at closed-door roundtables",
        ],
      },
      {
        title: "Research Fellow / Associate Fellow",
        portalRole: "Author",
        reportsTo: "Research Director / Senior Fellow",
        summary: "Researches assigned regional, security, economic, or technology portfolios.",
        responsibilities: [
          "Drafts analytical articles with full citations & references",
          "Submits manuscripts into the 8-stage editorial queue",
          "Updates thematic dossiers as events evolve",
        ],
      },
      {
        title: "Research Associate & Visiting / Guest Contributor",
        portalRole: "Author",
        reportsTo: "Research Director",
        summary: "Supports primary-source verification, literature tracking, and invited external essays.",
        responsibilities: [
          "Compiles archival sources, bibliographies, and datasets",
          "Contributes scoped commentary subject to full review",
          "Prepares draft backgrounders under fellow supervision",
        ],
      },
    ],
  },
  {
    number: "02",
    name: "Department of Open-Source Intelligence & Data",
    shortName: "Intelligence & OSINT",
    headPosition: "OSINT & Intelligence Desk Lead",
    mandate:
      "Runs lawful open-source verification, global situation monitoring, country dossiers, 9 regional hubs, timelines, and structured datasets.",
    portalModules: [
      { label: "Intelligence Desk", href: "/admin/intelligence" },
      { label: "Country Profiles", href: "/admin/countries" },
      { label: "Data & Datasets", href: "/admin/datasets" },
    ],
    positions: [
      {
        title: "OSINT & Intelligence Desk Lead",
        portalRole: "Editor",
        reportsTo: "Co-Founder / Director 1",
        summary: "Oversees open-source verification standards, confidence levels, and Intelligence Desk releases.",
        responsibilities: [
          "Enforces lawful public-source standards & methodology notes",
          "Approves Global Situation Monitor confidence ratings",
          "Coordinates OSINT briefings with Strategic Research",
        ],
      },
      {
        title: "OSINT Verification Analyst",
        portalRole: "Editor",
        reportsTo: "OSINT & Intelligence Desk Lead",
        summary: "Verifies public records, historical imagery, geolocation evidence, and chronological timelines.",
        responsibilities: [
          "Documents sources, dates, and limitations on every entry",
          "Maintains distinction between verified facts and developing claims",
          "Builds historical & contemporary event timelines",
        ],
      },
      {
        title: "Country & Regional Desk Analyst",
        portalRole: "Author",
        reportsTo: "OSINT & Intelligence Desk Lead",
        summary: "Maintains country profiles and regional assessments across all 9 global regions.",
        responsibilities: [
          "Updates political, economic, defence & foreign relations profiles",
          "Links country dossiers with related TDD publications",
          "Monitors regional diplomatic and security shifts",
        ],
      },
      {
        title: "Quantitative Data & Visualisation Analyst",
        portalRole: "Editor",
        reportsTo: "OSINT & Intelligence Desk Lead",
        summary: "Curates structured datasets, trade/economic comparisons, and analytical charts.",
        responsibilities: [
          "Publishes clean research datasets with source & limitation notes",
          "Maintains interactive Chart.js indicators and comparatives",
          "Validates numeric integrity before public release",
        ],
      },
    ],
  },
  {
    number: "03",
    name: "Department of Outreach, Events & External Affairs",
    shortName: "Outreach & Events",
    headPosition: "External Affairs & Events Lead",
    mandate:
      "Manages webinars, roundtables, institutional briefings, Dispatch Registry mailings, press enquiries, and academic collaborations.",
    portalModules: [
      { label: "Events", href: "/admin/events" },
      { label: "Registrations", href: "/admin/registrations" },
      { label: "Newsletter", href: "/admin/newsletter" },
      { label: "Contact Enquiries", href: "/admin/enquiries" },
    ],
    positions: [
      {
        title: "External Affairs & Partnerships Lead",
        portalRole: "Administrator",
        reportsTo: "Co-Founder / Director 1",
        summary: "Handles institutional partnerships, university outreach, media liaison, and incoming enquiries.",
        responsibilities: [
          "Triages enquiries across General, Media, Academic & Guest tracks",
          "Coordinates institutional collaborations and invitations",
          "Oversees media desk communications (media@thetdd.online)",
        ],
      },
      {
        title: "Events & Dialogues Coordinator",
        portalRole: "Administrator",
        reportsTo: "External Affairs Lead / Director 1",
        summary: "Organises public lectures, webinars, closed roundtables, speaker rosters, and attendee approvals.",
        responsibilities: [
          "Creates events, capacity limits, and speaker line-ups",
          "Approves registrants and distributes private meeting links securely",
          "Manages event updates, reminders, and attendance exports",
        ],
      },
      {
        title: "Dispatch Registry & Communications Officer",
        portalRole: "Administrator",
        reportsTo: "External Affairs Lead / Director 1",
        summary: "Curates subscriber briefings, newsletter dispatches, and audience engagement.",
        responsibilities: [
          "Builds and schedules Dispatch Registry research briefings",
          "Maintains subscriber consent compliance and double opt-in hygiene",
          "Coordinates release announcements for flagship papers",
        ],
      },
    ],
  },
];

const DIRECTOR_TWO_DEPTS: DepartmentOrgSpec[] = [
  {
    number: "04",
    name: "Department of Editorial Standards & Review",
    shortName: "Editorial Standards",
    headPosition: "Managing Editor / Editor-in-Chief",
    mandate:
      "Guards editorial objectivity, peer/editorial review rigour, citation accuracy, corrections accountability, and SEO metadata.",
    portalModules: [
      { label: "Editorial Reviews", href: "/admin/reviews" },
      { label: "SEO Management", href: "/admin/seo" },
    ],
    positions: [
      {
        title: "Managing Editor",
        portalRole: "Editor",
        reportsTo: "Co-Founder / Director 2",
        summary: "Controls the 8-stage publishing workflow and grants final approval/scheduling for public release.",
        responsibilities: [
          "Assigns submitted drafts for review and enforces turnaround SLAs",
          "Issues formal approvals, revision requests, or rejections",
          "Handles published corrections, clarifications, and retractions",
        ],
      },
      {
        title: "Senior Editorial Reviewer & Board Member",
        portalRole: "Editor",
        reportsTo: "Managing Editor / Director 2",
        summary: "Evaluates analytical originality, evidence quality, and freedom from institutional bias.",
        responsibilities: [
          "Audits factual claims against primary & scholarly sources",
          "Ensures clear separation between verified facts and opinions",
          "Reviews compliance with TDD Editorial Policy",
        ],
      },
      {
        title: "Copy, Citation & SEO Standards Editor",
        portalRole: "Editor",
        reportsTo: "Managing Editor",
        summary: "Standardises archival house style, bibliographic citations, and search discoverability.",
        responsibilities: [
          "Verifies APA/Chicago/MLA metadata, footnotes, and tables",
          "Configures canonical URLs, meta descriptions, and indexability",
          "Polishes structural clarity before scheduled publication",
        ],
      },
    ],
  },
  {
    number: "05",
    name: "Department of Research Programmes & Publications",
    shortName: "Programmes & Publications",
    headPosition: "Head of Research Programmes",
    mandate:
      "Maintains the 10 Research Programmes, subject categories & tags, and formal Publication Library releases (monographs, briefs, reports).",
    portalModules: [
      { label: "Publications", href: "/admin/publications" },
      { label: "Research Categories", href: "/admin/categories" },
      { label: "Research Tags", href: "/admin/tags" },
    ],
    positions: [
      {
        title: "Head of Research Programmes",
        portalRole: "Editor",
        reportsTo: "Co-Founder / Director 2",
        summary: "Designs the long-term research architecture across all 10 institutional programme areas.",
        responsibilities: [
          "Defines scope and core research questions for each programme",
          "Balances output across geopolitics, security, economics & history",
          "Coordinates programme pages and research taxonomy alignment",
        ],
      },
      {
        title: "Publications & Repository Coordinator",
        portalRole: "Administrator",
        reportsTo: "Director 2 / Head of Programmes",
        summary: "Publishes formal PDF Research Papers, White Papers, Working Papers, and Annual Reports.",
        responsibilities: [
          "Validates formatted PDFs, page counts, abstracts, and DOIs",
          "Manages contributor credits and archival repository classification",
          "Monitors aggregate publication download performance",
        ],
      },
      {
        title: "Taxonomy & Archive Curator",
        portalRole: "Editor",
        reportsTo: "Head of Research Programmes",
        summary: "Keeps research categories, subject tags, and cross-referenced archives structured cleanly.",
        responsibilities: [
          "Maintains clean article categories and research tags",
          "Prevents duplicate or fragmented topic labels",
          "Ensures archived records remain cleanly discoverable",
        ],
      },
    ],
  },
  {
    number: "06",
    name: "Department of Operations, Governance & Technology",
    shortName: "Operations & Governance",
    headPosition: "Director 2 / Operations Administrator",
    mandate:
      "Oversees staff onboarding, RBAC access permissions, contributor directory, legal/policy pages, audit logs, and security configuration.",
    portalModules: [
      { label: "Users & Permissions", href: "/admin/users" },
      { label: "Contributors", href: "/admin/contributors" },
      { label: "Website Pages", href: "/admin/pages" },
      { label: "Audit Logs", href: "/admin/audit-logs" },
      { label: "General Settings", href: "/admin/settings" },
    ],
    positions: [
      {
        title: "Governance & Compliance Lead (Co-Founder)",
        portalRole: "Super Admin",
        reportsTo: "Founding Council",
        summary: "Holds top-level governance authority over Administrator appointments, security logs, and policies.",
        responsibilities: [
          "Reviews Security & Editorial Audit Logs regularly",
          "Creates/revokes Administrator & Super Admin accounts",
          "Approves Privacy Policy, Terms of Use & Research Disclaimer updates",
        ],
      },
      {
        title: "Operations & People Administrator",
        portalRole: "Administrator",
        reportsTo: "Co-Founder / Director 2",
        summary: "Manages day-to-day staff onboarding, public contributor profiles, navigation, and portal layout.",
        responsibilities: [
          "Onboards Editors, Authors, and Subscribers via /admin/users",
          "Maintains verified Contributor biographies and designations",
          "Manages website navigation menus and Overview section visibility",
        ],
      },
      {
        title: "Platform Security & Systems Maintainer",
        portalRole: "Super Admin",
        reportsTo: "Co-Founder / Director 2",
        summary: "Safeguards hosting, database access (RLS), environment secrets, backups, and technical uptime.",
        responsibilities: [
          "Audits Supabase RLS policies, backups, and auth settings",
          "Rotates credentials and monitors rate limits & security headers",
          "Maintains deployment health on Vercel & Resend",
        ],
      },
    ],
  },
];

function DepartmentChartCard({
  dept,
  isOpen,
  onToggle,
}: {
  dept: DepartmentOrgSpec;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border border-[#2C1E12] bg-[#EDE7DB] text-xs">
      {/* Department Node Header */}
      <div className="border-b border-[#4A3522]/40 bg-[#E4DDD0]/60 px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-bold tracking-wider text-[#4A3522] uppercase">
            Dept. {dept.number}
          </span>
          <span className="text-[10px] font-bold text-[#2C1E12] uppercase">
            {dept.positions.length} Positions
          </span>
        </div>
        <h3 className="mt-1 text-sm font-bold text-[#111111]">{dept.name}</h3>
        <p className="mt-1 text-[11px] font-semibold text-[#4A3522]">
          Head: {dept.headPosition}
        </p>
        <p className="mt-1.5 leading-relaxed text-[#2C1E12]">{dept.mandate}</p>
      </div>

      {/* Clean Position Chain Summary Inside Chart */}
      <div className="px-4 py-3">
        <p className="text-[10px] font-bold tracking-wider text-[#4A3522] uppercase">
          Positions in Department
        </p>
        <ul className="mt-2 space-y-1.5 border-l-2 border-[#2C1E12] pl-3">
          {dept.positions.map((pos) => (
            <li key={pos.title} className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-bold text-[#111111]">{pos.title}</span>
              <span className="border border-[#4A3522]/60 bg-[#E4DDD0] px-1.5 py-0.5 text-[10px] font-semibold text-[#2C1E12]">
                {pos.portalRole}
              </span>
            </li>
          ))}
        </ul>

        {/* Quick Module Links */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#4A3522]/25 pt-2.5">
          {dept.portalModules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="border border-[#4A3522]/60 bg-[#E4DDD0] px-2 py-0.5 text-[10px] font-bold text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
            >
              {mod.label}
            </Link>
          ))}
        </div>

        {/* Interactive Dropdown Trigger */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="mt-3 flex w-full items-center justify-between border border-[#2C1E12] bg-[#E4DDD0] px-3 py-2 text-left text-[11px] font-bold tracking-wide text-[#111111] uppercase transition-colors hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
        >
          <span>
            {isOpen ? `Hide Role Explanations (${dept.shortName})` : `Explain Roles in ${dept.shortName}`}
          </span>
          {isOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
        </button>

        {/* Expanded Role Explanations */}
        {isOpen && (
          <div className="mt-3 space-y-2.5 border-t border-[#4A3522]/35 pt-3">
            {dept.positions.map((pos) => (
              <div
                key={pos.title}
                className="border border-[#4A3522]/50 bg-[#E4DDD0]/70 p-3 text-[11px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#111111]">{pos.title}</span>
                  <span className="border border-[#2C1E12] bg-[#EDE7DB] px-1.5 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                    Portal: {pos.portalRole}
                  </span>
                </div>
                <p className="mt-1 text-[10px] font-semibold text-[#4A3522]">
                  Reports to: {pos.reportsTo}
                </p>
                <p className="mt-1.5 text-[#111111]">{pos.summary}</p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#2C1E12]">
                  {pos.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrgChartClient({
  staffUsers,
  researchAreas,
}: {
  staffUsers: UserProfile[];
  researchAreas: ResearchArea[];
}) {
  const [openDepts, setOpenDepts] = useState<Record<string, boolean>>({});

  const allDeptNumbers = [...DIRECTOR_ONE_DEPTS, ...DIRECTOR_TWO_DEPTS].map((d) => d.number);
  const allExpanded = allDeptNumbers.every((num) => Boolean(openDepts[num]));

  const toggleDept = (num: string) => {
    setOpenDepts((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const toggleAllDepts = () => {
    const nextState: Record<string, boolean> = {};
    for (const num of allDeptNumbers) {
      nextState[num] = !allExpanded;
    }
    setOpenDepts(nextState);
  };

  const roleOrder: Array<Exclude<RoleSlug, "subscriber">> = ["super_admin", "admin", "editor", "researcher"];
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
            Two-Director hierarchy of positions and departments. Expand any department dropdown below to inspect exact role scopes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={toggleAllDepts}
            className="border border-[#4A3522] bg-[#E4DDD0] px-3.5 py-2 font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
          >
            {allExpanded ? "Collapse All Role Details" : "Expand All Role Details"}
          </button>
          <Link
            href="/admin/users"
            className="border border-[#4A3522] bg-[#EDE7DB] px-3.5 py-2 font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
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

      {/* Tier I + II + III Visual Tree Chart */}
      <section aria-label="Organisational chart of positions and departments">
        {/* Tier I: Founding Council */}
        <div className="mx-auto max-w-2xl border-2 border-[#2C1E12] bg-[#2C1E12] p-5 text-center text-[#EDE7DB]">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#CFC0A3] uppercase">
            Tier I · Founding Council
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-wider uppercase">
            Founding Council — Co-Founder 1 &amp; Co-Founder 2
          </h2>
          <p className="mt-1.5 text-xs text-[#DCD3C4]">
            Joint stewardship of TDD independence, institutional charter, senior fellowships, and co-signed official positions. Both hold Super Admin access.
          </p>
        </div>

        {/* Connector Lines */}
        <div className="mx-auto h-6 w-px bg-[#2C1E12]" aria-hidden="true" />
        <div className="hidden lg:block mx-auto w-1/2 border-t-2 border-[#2C1E12]" aria-hidden="true" />

        {/* Dual Director Columns */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Director 1 Pillar */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#4A3522] uppercase">
                    Tier II · Executive Director 1
                  </p>
                  <h2 className="mt-0.5 text-base font-bold tracking-wide text-[#111111] uppercase">
                    Director of Research, Intelligence/OSINT &amp; Outreach
                  </h2>
                </div>
                <span className="border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 text-[10px] font-bold text-[#EDE7DB] uppercase">
                  Co-Founder · Super Admin
                </span>
              </div>

              {/* Clean Tree Branch Stem into Departments */}
              <div className="ml-4 border-l-2 border-[#2C1E12] pl-4 pt-4 space-y-5">
                {DIRECTOR_ONE_DEPTS.map((dept) => (
                  <div key={dept.number} className="relative">
                    <span
                      className="absolute -left-4 top-5 h-0.5 w-4 bg-[#2C1E12]"
                      aria-hidden="true"
                    />
                    <DepartmentChartCard
                      dept={dept}
                      isOpen={Boolean(openDepts[dept.number])}
                      onToggle={() => toggleDept(dept.number)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Director 2 Pillar */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#4A3522] uppercase">
                    Tier II · Executive Director 2
                  </p>
                  <h2 className="mt-0.5 text-base font-bold tracking-wide text-[#111111] uppercase">
                    Director of Editorial, Research Programmes &amp; Operations
                  </h2>
                </div>
                <span className="border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 text-[10px] font-bold text-[#EDE7DB] uppercase">
                  Co-Founder · Super Admin
                </span>
              </div>

              {/* Clean Tree Branch Stem into Departments */}
              <div className="ml-4 border-l-2 border-[#2C1E12] pl-4 pt-4 space-y-5">
                {DIRECTOR_TWO_DEPTS.map((dept) => (
                  <div key={dept.number} className="relative">
                    <span
                      className="absolute -left-4 top-5 h-0.5 w-4 bg-[#2C1E12]"
                      aria-hidden="true"
                    />
                    <DepartmentChartCard
                      dept={dept}
                      isOpen={Boolean(openDepts[dept.number])}
                      onToggle={() => toggleDept(dept.number)}
                    />
                  </div>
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
