"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface PositionSpec {
  id: string;
  title: string;
  points: string[];
}

interface DepartmentSpec {
  number: string;
  name: string;
  positions: PositionSpec[];
}

const DIRECTOR_ONE_DEPTS: DepartmentSpec[] = [
  {
    number: "01",
    name: "Department of Research & OSINT",
    positions: [
      {
        id: "research-osint-lead",
        title: "Research & OSINT Lead",
        points: [
          "Access Role: Editor",
          "Reports to: Director 1 (Co-Founder)",
          "Sets quarterly research focus and lawful open-source verification standards",
          "Approves Situation Monitor confidence ratings, datasets, and flagship analyses",
          "Coordinates thematic briefs across geopolitics, security, economy, and technology",
        ],
      },
      {
        id: "research-fellow",
        title: "Research Fellow",
        points: [
          "Access Role: Author",
          "Reports to: Research & OSINT Lead / Director 1",
          "Drafts research essays, policy briefs, and long-form investigations with citations",
          "Submits completed manuscripts into editorial review",
          "Maintains assigned regional or thematic dossiers",
        ],
      },
      {
        id: "osint-country-analyst",
        title: "OSINT & Country Analyst",
        points: [
          "Access Role: Author",
          "Reports to: Research & OSINT Lead",
          "Maintains country profiles, 9 regional hubs, event timelines, and charts",
          "Verifies public records and documents sources, dates, and limitations",
          "Separates confirmed public facts from developing or unverified claims",
        ],
      },
      {
        id: "guest-contributor",
        title: "Guest Contributor",
        points: [
          "Access Role: Author",
          "Reports to: Research & OSINT Lead",
          "Contributes invited external essays or specialist commentary",
          "All submissions pass standard editorial verification prior to release",
        ],
      },
    ],
  },
  {
    number: "02",
    name: "Department of Outreach & Events",
    positions: [
      {
        id: "outreach-events-lead",
        title: "Outreach & Events Lead",
        points: [
          "Access Role: Administrator",
          "Reports to: Director 1 (Co-Founder)",
          "Manages academic partnerships, press desk (media@thetdd.online), and contact enquiries",
          "Organises webinars, roundtables, conferences, and approves event registrants",
          "Releases private meeting links strictly to approved attendees",
        ],
      },
      {
        id: "dispatch-coordinator",
        title: "Dispatch Coordinator",
        points: [
          "Access Role: Administrator",
          "Reports to: Outreach & Events Lead / Director 1",
          "Prepares and schedules Dispatch Registry research mailings",
          "Maintains subscriber consent records and double opt-in compliance",
          "Coordinates publication release notices",
        ],
      },
    ],
  },
];

const DIRECTOR_TWO_DEPTS: DepartmentSpec[] = [
  {
    number: "03",
    name: "Department of Editorial, Programmes & Publications",
    positions: [
      {
        id: "managing-editor",
        title: "Managing Editor",
        points: [
          "Access Role: Editor",
          "Reports to: Director 2 (Co-Founder)",
          "Controls the publishing workflow from submitted draft to approved release",
          "Assigns reviews, requests revisions, and manages corrections or archiving",
          "Approves institutional taxonomy, tags, and SEO metadata",
        ],
      },
      {
        id: "editorial-programmes-reviewer",
        title: "Editorial & Programmes Reviewer",
        points: [
          "Access Role: Editor",
          "Reports to: Managing Editor / Director 2",
          "Reviews factual evidence, citation accuracy (APA/Chicago/MLA), and neutrality",
          "Maintains scope across all 10 institutional Research Programmes",
          "Enforces TDD Editorial Policy and archival style",
        ],
      },
      {
        id: "publications-coordinator",
        title: "Publications Coordinator",
        points: [
          "Access Role: Administrator",
          "Reports to: Director 2 (Co-Founder)",
          "Publishes downloadable PDF Research Papers, Policy Briefs, and Monographs",
          "Verifies abstracts, DOIs, contributor credits, and page counts",
          "Tracks aggregate publication downloads without user tracking",
        ],
      },
    ],
  },
  {
    number: "04",
    name: "Department of Operations & Governance",
    positions: [
      {
        id: "co-founder-governance-lead",
        title: "Co-Founder / Governance Lead",
        points: [
          "Access Role: Super Admin",
          "Reports to: Founding Council",
          "Full platform authority including Administrator accounts and Organisation Chart",
          "Audits security logs, RLS policies, backups, and Vercel/Supabase health",
          "Signs off Privacy Policy, Terms of Use, Research Disclaimer, and institutional stands",
        ],
      },
      {
        id: "operations-administrator",
        title: "Operations Administrator",
        points: [
          "Access Role: Administrator",
          "Reports to: Director 2 (Co-Founder)",
          "Onboards Editors, Authors, and public Contributor profiles",
          "Manages website pages, navigation menus, and portal visibility per role",
          "Handles day-to-day institutional settings",
        ],
      },
    ],
  },
];

const ACCESS_ROLE_PROFILES = [
  {
    role: "Super Admin",
    points: [
      "Assigned to: Co-Founders (Directors 1 & 2)",
      "Can create/revoke Administrators & Super Admins, inspect Audit Logs, and manage all settings",
    ],
  },
  {
    role: "Administrator",
    points: [
      "Assigned to: Operations, Outreach, Events & Publications leads",
      "Can add Editors/Authors, manage Contributors, Events, Enquiries, Newsletter & Publications",
    ],
  },
  {
    role: "Editor",
    points: [
      "Assigned to: Research, OSINT & Editorial leads",
      "Can review, approve, schedule, and publish articles, Intelligence Desk entries, datasets & SEO",
    ],
  },
  {
    role: "Author",
    points: [
      "Assigned to: Research Fellows, Analysts & Guest Contributors",
      "Can create and edit own drafts and submit for review; cannot publish or access admin settings",
    ],
  },
];

const ALL_POSITION_IDS = [...DIRECTOR_ONE_DEPTS, ...DIRECTOR_TWO_DEPTS].flatMap((dept) =>
  dept.positions.map((pos) => pos.id)
);

function DepartmentNode({
  dept,
  openPositions,
  onTogglePosition,
}: {
  dept: DepartmentSpec;
  openPositions: Record<string, boolean>;
  onTogglePosition: (id: string) => void;
}) {
  return (
    <div className="border border-[#2C1E12] bg-[#EDE7DB]">
      <div className="border-b border-[#4A3522]/40 bg-[#E4DDD0]/70 px-4 py-2.5">
        <h3 className="text-xs sm:text-sm font-bold tracking-wide text-[#111111] uppercase">
          {dept.number}. {dept.name}
        </h3>
      </div>

      <ul className="divide-y divide-[#4A3522]/25">
        {dept.positions.map((pos) => {
          const isOpen = Boolean(openPositions[pos.id]);
          return (
            <li key={pos.id}>
              <button
                type="button"
                onClick={() => onTogglePosition(pos.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs font-semibold text-[#111111] transition-colors hover:bg-[#E4DDD0]"
              >
                <span>{pos.title}</span>
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#4A3522]" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#4A3522]" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-[#4A3522]/25 bg-[#E4DDD0]/55 px-5 py-2.5">
                  <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#2C1E12]">
                    {pos.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function OrgChartClient() {
  const [openPositions, setOpenPositions] = useState<Record<string, boolean>>({});
  const [showRolesKey, setShowRolesKey] = useState(false);

  const allExpanded = ALL_POSITION_IDS.every((id) => Boolean(openPositions[id]));

  const togglePosition = (id: string) => {
    setOpenPositions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    for (const id of ALL_POSITION_IDS) {
      next[id] = !allExpanded;
    }
    setOpenPositions(next);
  };

  return (
    <div className="space-y-8 text-[#111111]">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
          Institutional Organisation Chart
        </h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowRolesKey((prev) => !prev)}
            aria-expanded={showRolesKey}
            className="border border-[#4A3522] bg-[#EDE7DB] px-3.5 py-2 text-xs font-bold text-[#111111] uppercase hover:bg-[#E4DDD0]"
          >
            {showRolesKey ? "Hide Access Roles (4)" : "Access Roles (4)"}
          </button>
          <button
            type="button"
            onClick={toggleAll}
            className="border border-[#4A3522] bg-[#E4DDD0] px-3.5 py-2 text-xs font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
          >
            {allExpanded ? "Collapse All" : "Expand All"}
          </button>
        </div>
      </div>

      {/* Collapsible 4 Access Roles Summary */}
      {showRolesKey && (
        <div className="grid gap-3 border border-[#2C1E12] bg-[#E4DDD0] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESS_ROLE_PROFILES.map((item) => (
            <div key={item.role} className="border border-[#4A3522]/50 bg-[#EDE7DB] p-3 text-xs">
              <p className="font-bold text-[#111111] uppercase">{item.role}</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#2C1E12]">
                {item.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Clean Hierarchical Org Chart */}
      <section aria-label="Organisational chart of positions and departments">
        {/* Tier I: Founding Council */}
        <div className="mx-auto max-w-md border-2 border-[#2C1E12] bg-[#2C1E12] px-6 py-4 text-center text-[#EDE7DB]">
          <h2 className="text-sm sm:text-base font-bold tracking-wider uppercase">
            Founding Council
          </h2>
          <p className="mt-1 text-xs text-[#DCD3C4]">
            Co-Founder 1 &amp; Co-Founder 2
          </p>
        </div>

        {/* Connector Trunk */}
        <div className="mx-auto h-6 w-px bg-[#2C1E12]" aria-hidden="true" />
        <div className="hidden lg:block mx-auto w-1/2 border-t-2 border-[#2C1E12]" aria-hidden="true" />

        {/* Tier II: Dual Directors -> Tier III: 4 Departments & 11 Positions */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Director 1 Column */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  Director 1 — Research, Intelligence/OSINT &amp; Outreach
                </h2>
              </div>

              <div className="ml-3 sm:ml-4 border-l-2 border-[#2C1E12] pl-3 sm:pl-4 pt-4 space-y-4">
                {DIRECTOR_ONE_DEPTS.map((dept) => (
                  <div key={dept.number} className="relative">
                    <span
                      className="absolute -left-3 sm:-left-4 top-5 h-0.5 w-3 sm:w-4 bg-[#2C1E12]"
                      aria-hidden="true"
                    />
                    <DepartmentNode
                      dept={dept}
                      openPositions={openPositions}
                      onTogglePosition={togglePosition}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Director 2 Column */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  Director 2 — Editorial, Research Programmes &amp; Operations
                </h2>
              </div>

              <div className="ml-3 sm:ml-4 border-l-2 border-[#2C1E12] pl-3 sm:pl-4 pt-4 space-y-4">
                {DIRECTOR_TWO_DEPTS.map((dept) => (
                  <div key={dept.number} className="relative">
                    <span
                      className="absolute -left-3 sm:-left-4 top-5 h-0.5 w-3 sm:w-4 bg-[#2C1E12]"
                      aria-hidden="true"
                    />
                    <DepartmentNode
                      dept={dept}
                      openPositions={openPositions}
                      onTogglePosition={togglePosition}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
