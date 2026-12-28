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
        id: "research-chief",
        title: "Research Chief",
        points: [
          "Account & Access Role: research@thetdd.org (Research Chief)",
          "Reports to: CEO (Director 1)",
          "Oversees Articles, Editorial Reviews, Intelligence Desk, Country Profiles, Datasets & Media",
          "Sets research focus and open-source verification standards",
        ],
      },
      {
        id: "author",
        title: "Author",
        points: [
          "Account & Access Role: author@thetdd.org (Author)",
          "Reports to: Research Chief",
          "Creates and edits own article drafts and media uploads",
          "Submits completed manuscripts into editorial review (cannot self-publish)",
        ],
      },
    ],
  },
  {
    number: "02",
    name: "Department of Outreach & Events",
    positions: [
      {
        id: "outreach-chief",
        title: "Outreach Chief",
        points: [
          "Account & Access Role: outreach@thetdd.org (Outreach Chief)",
          "Reports to: CEO (Director 1)",
          "Manages Events, Event Registrations, Contact Enquiries & Newsletter / Dispatch Registry",
          "Coordinates academic partnerships, press desk, and private roundtable approvals",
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
        id: "publications-chief",
        title: "Publications Chief",
        points: [
          "Account & Access Role: publication@thetdd.org (Publications Chief)",
          "Reports to: COO (Director 2)",
          "Manages formal PDF Publications, Research Categories, Tags, SEO, Articles & Reviews",
          "Oversees Research Papers, Policy Briefs, Monographs, DOIs & publication archives",
        ],
      },
      {
        id: "editor",
        title: "Editor",
        points: [
          "Account & Access Role: editor@thetdd.org (Editor)",
          "Reports to: Publications Chief / COO",
          "Reviews, edits, approves, schedules, and publishes submitted manuscripts",
          "Maintains Categories, Tags, SEO metadata, Country Profiles, OSINT & Datasets",
        ],
      },
    ],
  },
  {
    number: "04",
    name: "Department of Operations & Governance",
    positions: [
      {
        id: "operations-chief",
        title: "Operations Chief",
        points: [
          "Account & Access Role: operations@thetdd.org (Operations)",
          "Reports to: COO (Director 2)",
          "Manages staff onboarding (Chiefs, Editors, Authors, Readers) & Contributors directory",
          "Maintains Website Pages, Navigation, Analytics & General Settings",
        ],
      },
    ],
  },
];

const ACCESS_ROLE_PROFILES = [
  {
    role: "CEO (ceo@thetdd.org)",
    points: [
      "Director 1 — Research, OSINT & Outreach",
      "Full system & governance authority, Audit Logs & Organisation Chart",
    ],
  },
  {
    role: "COO (coo@thetdd.org)",
    points: [
      "Director 2 — Editorial, Programmes & Operations",
      "Full system & governance authority, Audit Logs & Organisation Chart",
    ],
  },
  {
    role: "Operations (operations@thetdd.org)",
    points: [
      "Department Chief — Operations & Governance",
      "Staff Accounts (non-executive), Contributors, Pages, Navigation, Analytics & Settings",
    ],
  },
  {
    role: "Research Chief (research@thetdd.org)",
    points: [
      "Department Chief — Research & OSINT",
      "Articles, Reviews, Intelligence Desk, Country Profiles, Datasets & Media",
    ],
  },
  {
    role: "Outreach Chief (outreach@thetdd.org)",
    points: [
      "Department Chief — Outreach & Events",
      "Events, Registrations, Contact Enquiries & Newsletter / Dispatch Registry",
    ],
  },
  {
    role: "Publications Chief (publication@thetdd.org)",
    points: [
      "Department Chief — Editorial & Publications",
      "Publications PDFs, Articles, Reviews, Categories, Tags & SEO",
    ],
  },
  {
    role: "Editor (editor@thetdd.org)",
    points: [
      "Editorial Desk",
      "Approves/publishes Articles; edits Categories, Tags, OSINT, Countries, Datasets & SEO",
    ],
  },
  {
    role: "Author (author@thetdd.org)",
    points: [
      "Contributing Writer",
      "Creates/edits own Article drafts & Media; submits for editorial review",
    ],
  },
  {
    role: "Reader (reader@thetdd.org)",
    points: [
      "Public Subscriber Account (/account)",
      "Saved bookmarks & Dispatch Registry preferences (no /admin access)",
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
            {showRolesKey ? "Hide Access Roles (9)" : "Access Roles (9)"}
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

      {/* Collapsible 9 Access Roles Summary */}
      {showRolesKey && (
        <div className="grid gap-3 border border-[#2C1E12] bg-[#E4DDD0] p-4 sm:grid-cols-2 lg:grid-cols-3">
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
            CEO &amp; COO
          </p>
        </div>

        {/* Connector Trunk */}
        <div className="mx-auto h-6 w-px bg-[#2C1E12]" aria-hidden="true" />
        <div className="hidden lg:block mx-auto w-1/2 border-t-2 border-[#2C1E12]" aria-hidden="true" />

        {/* Tier II: CEO & COO -> Tier III: 4 Departments & Positions */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* CEO Pillar */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  CEO — Research, Intelligence/OSINT &amp; Outreach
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

          {/* COO Pillar */}
          <div className="flex flex-col">
            <div className="hidden lg:block mx-auto h-5 w-px bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  COO — Editorial, Research Programmes &amp; Operations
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
