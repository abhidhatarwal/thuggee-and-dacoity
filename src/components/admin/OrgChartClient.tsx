"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface PositionSpec {
  id: string;
  title: string;
  points: string[];
}

interface DepartmentSpec {
  id: string;
  name: string;
  positions: PositionSpec[];
}

const DIRECTOR_ONE_DEPTS: DepartmentSpec[] = [
  {
    id: "research-osint",
    name: "Department of Research & OSINT",
    positions: [
      {
        id: "research-chief",
        title: "Research Chief",
        points: [
          "Account & Login Email: research@thetdd.online (Research Chief)",
          "Reports to: CEO (Director 1)",
          "Oversees Articles, Editorial Reviews, Intelligence Desk, Country Profiles, Datasets & Media",
          "Sets research focus and open-source verification standards",
        ],
      },
      {
        id: "author",
        title: "Author",
        points: [
          "Account & Login Email: author@thetdd.online (Author)",
          "Reports to: Research Chief",
          "Creates and edits own article drafts and media uploads",
          "Submits completed manuscripts into editorial review (cannot self-publish)",
        ],
      },
    ],
  },
  {
    id: "outreach-events",
    name: "Department of Outreach & Events",
    positions: [
      {
        id: "outreach-chief",
        title: "Outreach Chief",
        points: [
          "Account & Login Email: outreach@thetdd.online (Outreach Chief)",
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
    id: "editorial-publications",
    name: "Department of Editorial, Programmes & Publications",
    positions: [
      {
        id: "publications-chief",
        title: "Publications Chief",
        points: [
          "Account & Login Email: publication@thetdd.online (Publications Chief)",
          "Reports to: COO (Director 2)",
          "Manages formal PDF Publications, Research Categories, Tags, SEO, Articles & Reviews",
          "Oversees Research Papers, Policy Briefs, Monographs, DOIs & publication archives",
        ],
      },
      {
        id: "editor",
        title: "Editor",
        points: [
          "Account & Login Email: editor@thetdd.online (Editor)",
          "Reports to: Publications Chief / COO",
          "Reviews, edits, approves, schedules, and publishes submitted manuscripts",
          "Maintains Categories, Tags, SEO metadata, Country Profiles, OSINT & Datasets",
        ],
      },
    ],
  },
  {
    id: "operations-governance",
    name: "Department of Operations & Governance",
    positions: [
      {
        id: "operations-chief",
        title: "Operations Chief",
        points: [
          "Account & Login Email: operations@thetdd.online (Operations)",
          "Reports to: COO (Director 2)",
          "Manages Contributors directory, Website Pages, Navigation, Analytics & General Settings",
          "Supports day-to-day institutional governance and operational coordination",
        ],
      },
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
          {dept.name}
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

function DepartmentTreeBranch({
  depts,
  openPositions,
  onTogglePosition,
}: {
  depts: DepartmentSpec[];
  openPositions: Record<string, boolean>;
  onTogglePosition: (id: string) => void;
}) {
  return (
    <div className="pt-4">
      {depts.map((dept, idx) => {
        const isLast = idx === depts.length - 1;
        return (
          <div key={dept.id} className={`relative pl-6 ${isLast ? "" : "pb-4"}`}>
            {/* Vertical trunk down from pillar card; terminates cleanly at last department branch */}
            <span
              className={`absolute left-2 w-[2px] bg-[#2C1E12] ${isLast ? "top-0 h-5" : "top-0 bottom-0"}`}
              aria-hidden="true"
            />
            {/* Horizontal branch line connecting trunk directly to department card */}
            <span
              className="absolute left-2 top-5 h-[2px] w-4 bg-[#2C1E12]"
              aria-hidden="true"
            />
            <DepartmentNode
              dept={dept}
              openPositions={openPositions}
              onTogglePosition={onTogglePosition}
            />
          </div>
        );
      })}
    </div>
  );
}

export function OrgChartClient() {
  const [openPositions, setOpenPositions] = useState<Record<string, boolean>>({});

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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
          Institutional Organisation Chart
        </h1>
        <button
          type="button"
          onClick={toggleAll}
          className="border border-[#4A3522] bg-[#E4DDD0] px-3.5 py-2 text-xs font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      <section aria-label="Organisational chart of positions and departments">
        {/* Tier I: Founding Council */}
        <div className="mx-auto max-w-sm border-2 border-[#2C1E12] bg-[#2C1E12] px-6 py-4 text-center text-[#EDE7DB]">
          <h2 className="text-sm sm:text-base font-bold tracking-wider uppercase">
            Founding Council
          </h2>
          <p className="mt-1 text-xs text-[#DCD3C4]">CEO &amp; COO</p>
        </div>

        {/* Center vertical stem down from Founding Council */}
        <div className="mx-auto h-6 w-[2px] bg-[#2C1E12]" aria-hidden="true" />

        {/* Tier II -> Tier III connected T-branch tree */}
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Director 1 Pillar (Left) */}
          <div className="relative lg:pr-4">
            <span
              className="hidden lg:block absolute top-0 left-[calc(50%-0.5rem)] right-0 h-[2px] bg-[#2C1E12]"
              aria-hidden="true"
            />
            <div className="hidden lg:block mx-auto h-6 w-[2px] bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  CEO — Research, Intelligence/OSINT &amp; Outreach
                </h2>
              </div>
              <DepartmentTreeBranch
                depts={DIRECTOR_ONE_DEPTS}
                openPositions={openPositions}
                onTogglePosition={togglePosition}
              />
            </div>
          </div>

          {/* Director 2 Pillar (Right) */}
          <div className="relative lg:pl-4">
            <span
              className="hidden lg:block absolute top-0 left-0 right-[calc(50%-0.5rem)] h-[2px] bg-[#2C1E12]"
              aria-hidden="true"
            />
            <div className="mx-auto h-6 w-[2px] bg-[#2C1E12]" aria-hidden="true" />
            <div className="border-2 border-[#2C1E12] bg-[#E4DDD0] p-4 sm:p-5">
              <div className="border-b border-[#2C1E12] pb-3">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[#111111] uppercase">
                  COO — Editorial, Research Programmes &amp; Operations
                </h2>
              </div>
              <DepartmentTreeBranch
                depts={DIRECTOR_TWO_DEPTS}
                openPositions={openPositions}
                onTogglePosition={togglePosition}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
