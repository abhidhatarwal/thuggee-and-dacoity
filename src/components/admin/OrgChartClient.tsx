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
    name: "Department of Strategic Research",
    positions: [
      {
        id: "research-director",
        title: "Research Director",
        points: [
          "Portal Access: Editor",
          "Reports to: Director 1 (Co-Founder)",
          "Defines quarterly research priorities and thematic direction",
          "Reviews analytical methodology and hypothesis framing",
          "Leads flagship TDD Perspective institutional essays",
        ],
      },
      {
        id: "senior-research-fellow",
        title: "Senior Research Fellow",
        points: [
          "Portal Access: Author",
          "Reports to: Research Director & Director 1",
          "Authors flagship policy briefs, research papers, and monographs",
          "Advises fellows and associates on complex investigations",
          "Represents TDD at closed-door roundtables and dialogues",
        ],
      },
      {
        id: "research-fellow",
        title: "Research Fellow / Associate Fellow",
        points: [
          "Portal Access: Author",
          "Reports to: Research Director & Senior Research Fellows",
          "Drafts evidence-based analytical articles with full citations",
          "Submits manuscripts through the 8-stage editorial review queue",
          "Maintains assigned regional, security, economic, or technology portfolios",
        ],
      },
      {
        id: "research-associate",
        title: "Research Associate & Visiting / Guest Contributor",
        points: [
          "Portal Access: Author",
          "Reports to: Research Director",
          "Compiles primary-source archives, bibliographies, and background notes",
          "Contributes invited external commentary subject to full editorial review",
          "Assists fellows with fact-checking and citation verification",
        ],
      },
    ],
  },
  {
    number: "02",
    name: "Department of Open-Source Intelligence & Data",
    positions: [
      {
        id: "osint-lead",
        title: "OSINT & Intelligence Desk Lead",
        points: [
          "Portal Access: Editor",
          "Reports to: Director 1 (Co-Founder)",
          "Sets lawful open-source verification standards and methodology",
          "Approves confidence ratings for Global Situation Monitor entries",
          "Coordinates OSINT briefings with Strategic Research desks",
        ],
      },
      {
        id: "osint-analyst",
        title: "OSINT Verification Analyst",
        points: [
          "Portal Access: Editor",
          "Reports to: OSINT & Intelligence Desk Lead",
          "Verifies public records, imagery, geolocation data, and chronological timelines",
          "Documents sources, dates, and limitations on every public entry",
          "Maintains strict distinction between verified facts and developing claims",
        ],
      },
      {
        id: "country-regional-analyst",
        title: "Country & Regional Desk Analyst",
        points: [
          "Portal Access: Author",
          "Reports to: OSINT & Intelligence Desk Lead",
          "Maintains country profiles across politics, economy, defence, and foreign relations",
          "Updates all 9 global regional hubs with verified developments",
          "Links country dossiers with published TDD research",
        ],
      },
      {
        id: "data-visualisation-analyst",
        title: "Quantitative Data & Visualisation Analyst",
        points: [
          "Portal Access: Editor",
          "Reports to: OSINT & Intelligence Desk Lead",
          "Curates structured economic, trade, and strategic datasets",
          "Builds interactive charts with explicit source and limitation notes",
          "Validates numeric integrity before public release",
        ],
      },
    ],
  },
  {
    number: "03",
    name: "Department of Outreach, Events & External Affairs",
    positions: [
      {
        id: "external-affairs-lead",
        title: "External Affairs & Partnerships Lead",
        points: [
          "Portal Access: Administrator",
          "Reports to: Director 1 (Co-Founder)",
          "Manages academic partnerships, institutional outreach, and invitations",
          "Triages enquiries across General, Media, Academic, and Guest tracks",
          "Oversees institutional media communications (media@thetdd.online)",
        ],
      },
      {
        id: "events-coordinator",
        title: "Events & Dialogues Coordinator",
        points: [
          "Portal Access: Administrator",
          "Reports to: External Affairs Lead & Director 1",
          "Organises webinars, roundtables, conferences, and public lectures",
          "Sets speaker line-ups, seat capacities, and registration windows",
          "Approves registrants and shares private meeting links securely",
        ],
      },
      {
        id: "dispatch-officer",
        title: "Dispatch Registry & Communications Officer",
        points: [
          "Portal Access: Administrator",
          "Reports to: External Affairs Lead & Director 1",
          "Composes and schedules Dispatch Registry subscriber mailings",
          "Maintains subscriber consent records and double opt-in hygiene",
          "Coordinates release announcements for flagship publications",
        ],
      },
    ],
  },
];

const DIRECTOR_TWO_DEPTS: DepartmentSpec[] = [
  {
    number: "04",
    name: "Department of Editorial Standards & Review",
    positions: [
      {
        id: "managing-editor",
        title: "Managing Editor",
        points: [
          "Portal Access: Editor",
          "Reports to: Director 2 (Co-Founder)",
          "Oversees the 8-stage editorial workflow from draft to publication",
          "Assigns peer reviewers and issues formal approvals or revision requests",
          "Handles post-publication corrections, clarifications, and archiving",
        ],
      },
      {
        id: "editorial-reviewer",
        title: "Senior Editorial Reviewer & Board Member",
        points: [
          "Portal Access: Editor",
          "Reports to: Managing Editor & Director 2",
          "Evaluates analytical rigour, primary evidence quality, and neutrality",
          "Audits factual claims to ensure separation of verified facts from analysis",
          "Enforces TDD Editorial Policy standards",
        ],
      },
      {
        id: "copy-seo-editor",
        title: "Copy, Citation & SEO Standards Editor",
        points: [
          "Portal Access: Editor",
          "Reports to: Managing Editor",
          "Standardises archival house style, footnotes, tables, and citation metadata",
          "Configures SEO titles, meta descriptions, and canonical URLs",
          "Finalises structural clarity prior to scheduled publication",
        ],
      },
    ],
  },
  {
    number: "05",
    name: "Department of Research Programmes & Publications",
    positions: [
      {
        id: "head-programmes",
        title: "Head of Research Programmes",
        points: [
          "Portal Access: Editor",
          "Reports to: Director 2 (Co-Founder)",
          "Directs thematic scope across all 10 institutional Research Programmes",
          "Balances research coverage across geopolitics, security, economics, and history",
          "Maintains alignment between programme pages and active manuscripts",
        ],
      },
      {
        id: "publications-coordinator",
        title: "Publications & Repository Coordinator",
        points: [
          "Portal Access: Administrator",
          "Reports to: Director 2 & Head of Research Programmes",
          "Publishes formal PDF Research Papers, White Papers, and Policy Briefs",
          "Verifies abstracts, page counts, DOIs, and contributor credits",
          "Monitors aggregate publication downloads without personal tracking",
        ],
      },
      {
        id: "archive-curator",
        title: "Taxonomy & Archive Curator",
        points: [
          "Portal Access: Editor",
          "Reports to: Head of Research Programmes",
          "Maintains clean article categories, research tags, and archive links",
          "Prevents duplicate or fragmented subject classifications",
          "Ensures archived editions remain cleanly indexed and searchable",
        ],
      },
    ],
  },
  {
    number: "06",
    name: "Department of Operations, Governance & Technology",
    positions: [
      {
        id: "governance-lead",
        title: "Governance & Compliance Lead (Co-Founder)",
        points: [
          "Portal Access: Super Admin",
          "Reports to: Founding Council",
          "Appoints and revokes Super Admin and Administrator staff accounts",
          "Reviews security and editorial Audit Logs regularly",
          "Approves Privacy Policy, Terms of Use, and Research Disclaimer updates",
        ],
      },
      {
        id: "operations-admin",
        title: "Operations & People Administrator",
        points: [
          "Portal Access: Administrator",
          "Reports to: Director 2 (Co-Founder)",
          "Onboards Editors, Authors, and Subscribers via Users & Permissions",
          "Maintains verified Contributor biographies and designations",
          "Manages website navigation menus and portal Overview visibility",
        ],
      },
      {
        id: "security-maintainer",
        title: "Platform Security & Systems Maintainer",
        points: [
          "Portal Access: Super Admin",
          "Reports to: Director 2 (Co-Founder)",
          "Audits Supabase RLS policies, backups, and authentication controls",
          "Manages API credentials, rate limits, and HTTP security headers",
          "Monitors Vercel hosting and Resend email delivery health",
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
      {/* Department Title Only */}
      <div className="border-b border-[#4A3522]/40 bg-[#E4DDD0]/70 px-4 py-2.5">
        <h3 className="text-xs sm:text-sm font-bold tracking-wide text-[#111111] uppercase">
          {dept.number}. {dept.name}
        </h3>
      </div>

      {/* Positions List with Individual Dropdowns */}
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
        <button
          type="button"
          onClick={toggleAll}
          className="border border-[#4A3522] bg-[#E4DDD0] px-3.5 py-2 text-xs font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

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

        {/* Tier II: Dual Directors -> Tier III: Departments & Positions */}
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
