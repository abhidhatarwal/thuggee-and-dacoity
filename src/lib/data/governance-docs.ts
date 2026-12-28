export type GovernanceBlock =
  | { type: "subheading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: Array<string | [string, string]> }
  | { type: "table"; headers: string[]; widths?: number[]; rows: string[][] };

export interface GovernanceSection {
  heading: string;
  blocks: GovernanceBlock[];
}

export interface GovernanceDocumentSpec {
  slug: string;
  filename: string;
  docId: string;
  category: string;
  appliesTo: string;
  title: string;
  subtitle: string;
  calloutLabel?: string | null;
  callout?: string | null;
  sections: GovernanceSection[];
}

export const GOVERNANCE_DOCUMENTS: GovernanceDocumentSpec[] = [
  {
    "slug": "01-founding-charter",
    "filename": "01-Founding-Charter.docx",
    "docId": "TDD-GOV-01",
    "category": "Foundational Charter",
    "appliesTo": "Entire Institution, Founding Council & All Contributors",
    "title": "Founding Charter",
    "subtitle": "Establishes the Purpose, Mandate, Core Domains, and Institutional Authority of TDD",
    "calloutLabel": "Founding Premise",
    "callout": "Not everything is as it appears. Understanding requires looking beyond the obvious. — Thuggee and Dacoity Department (TDD), Insight Unveiled.",
    "sections": [
      {
        "heading": "1. Establishment and Name",
        "blocks": [
          {
            "type": "paragraph",
            "text": "The Thuggee and Dacoity Department (abbreviated TDD, operating under the motto 'Insight Unveiled') is hereby constituted as an independent intellectual institution dedicated to long-horizon strategic research, critical analysis, open-source verification, and public-interest scholarship."
          },
          {
            "type": "paragraph",
            "text": "The institutional name draws from historical archival nomenclature associated with systematic pattern-uncovering and network inquiry, reimagined strictly as a civilian analytical think tank. TDD exercises no governmental, statutory, judicial, police, military, or covert intelligence authority."
          }
        ]
      },
      {
        "heading": "2. Institutional Purpose",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Modern international affairs are marked by dense informational noise, fragmented reporting, and short-cycle commentary. TDD exists to examine the structural forces, material interests, institutional arrangements, and historical currents shaping societies, states, and the international order."
          },
          {
            "type": "bullets",
            "items": [
              [
                "Depth Over Speed",
                "TDD is not a breaking-news outlet or partisan forum; it prioritises verified records, analytical clarity, and enduring reference quality."
              ],
              [
                "Public Intellectual Contribution",
                "To make complex geopolitical, economic, security, technological, and historical developments intelligible to scholars, policymakers, and citizens."
              ],
              [
                "Methodological Transparency",
                "To distinguish documented evidence clearly from working hypotheses, scenario assessments, and individual commentary."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Ten Foundational Research Programmes",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Research at TDD is organised around ten permanent analytical verticals:"
          },
          {
            "type": "bullets",
            "items": [
              "1. Geopolitics & International Relations",
              "2. National Security & Strategic Studies",
              "3. Defence & Military Affairs",
              "4. Intelligence Studies & OSINT (lawful public-source inquiry)",
              "5. Global Economics & Trade",
              "6. Foreign Policy & Diplomacy",
              "7. Technology & Cyber Policy",
              "8. History & Political Thought",
              "9. Governance & Public Policy",
              "10. Emerging Global Challenges"
            ]
          }
        ]
      },
      {
        "heading": "4. Foundational Principles",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Intellectual Independence",
                "Free from governmental, partisan, or commercial control."
              ],
              [
                "Research Integrity",
                "Zero tolerance for fabrication, falsification, or plagiarism."
              ],
              [
                "Evidence-Based Analysis",
                "Grounded in primary sources, empirical records, and transparent citations."
              ],
              [
                "Transparency",
                "Clear disclosure of sources, limitations, and contributor authorship."
              ],
              [
                "Analytical Objectivity",
                "Rigorous evaluation of competing explanations before reaching conclusions."
              ],
              [
                "Academic Rigour",
                "Structured peer and editorial review prior to institutional release."
              ],
              [
                "Responsible Publication",
                "Lawful sourcing without private-person targeting, surveillance, or sensationalism."
              ],
              [
                "Open Inquiry",
                "Protecting scholarly debate across differing evidence-backed viewpoints."
              ]
            ]
          }
        ]
      },
      {
        "heading": "5. Charter Custody and Amendments",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Custody of this Founding Charter rests jointly with the Founding Council (Chief Executive Officer and Chief Operating Officer). Amendments affecting TDD's independent status, core mission, or research integrity commitments require formal written approval by the Founding Council and shall be recorded in the institutional governance archive."
          }
        ]
      }
    ]
  },
  {
    "slug": "02-mission-and-vision",
    "filename": "02-Mission-and-Vision.docx",
    "docId": "TDD-GOV-02",
    "category": "Strategic Direction",
    "appliesTo": "Leadership, Research Programmes, Editorial & Outreach",
    "title": "Mission & Vision",
    "subtitle": "Defines the Long-Term Intellectual Objectives and Analytical Mandate of TDD",
    "calloutLabel": "Official Vision & Mission Statements",
    "callout": "Vision: \"To develop an informed understanding of the forces shaping societies, states and the international order.\"\nMission: \"To produce independent research, challenge conventional assumptions and make complex global developments understandable through evidence-based analysis.\"",
    "sections": [
      {
        "heading": "1. Institutional Vision",
        "blocks": [
          {
            "type": "paragraph",
            "text": "TDD envisions an informed public sphere and policy discourse anchored in verifiable evidence, historical literacy, and disciplined strategic reasoning rather than reactive headlines or inherited assumptions."
          },
          {
            "type": "paragraph",
            "text": "By building an accessible archival library of research papers, policy briefs, country dossiers, datasets, and open-source corroboration studies, TDD seeks to strengthen long-term analytical understanding across regions and disciplines."
          }
        ]
      },
      {
        "heading": "2. Institutional Mission",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Produce Independent Research",
                "Author and publish long-form monographs, working papers, policy briefs, and strategic assessments free from political or sponsor direction."
              ],
              [
                "Challenge Conventional Assumptions",
                "Examine hidden structural incentives, second-order consequences, and overlooked archival context beneath surface narratives."
              ],
              [
                "Demystify Global Complexity",
                "Translate multi-domain developments across geopolitics, economics, defence, and emerging technology into clear, structured scholarship."
              ],
              [
                "Advance Open-Source Discipline",
                "Demonstrate how lawful, publicly accessible records and documented methodologies can corroborate complex international developments."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Long-Term Strategic Objectives",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Horizon",
              "Strategic Pillar",
              "Measurable Institutional Focus"
            ],
            "widths": [
              1.3,
              1.8,
              3.37
            ],
            "rows": [
              [
                "Research Repository",
                "Publication Library",
                "Develop a structured archive of Research Papers, Policy Briefs, White Papers, Working Papers, and Monographs with complete citations and downloadable PDFs."
              ],
              [
                "Intelligence Desk",
                "Public-Source Analysis",
                "Maintain the Global Situation Monitor, Country Profiles across nine regional hubs, historical timelines, and empirical datasets with source limitations."
              ],
              [
                "Editorial Cadence",
                "Quality Over Volume",
                "Enforce multi-stage manuscript review separating confirmed public records from analytical hypotheses before public release."
              ],
              [
                "Public Engagement",
                "Dialogues & Briefings",
                "Convene webinars, roundtables, public lectures, and structured dispatches that connect contributors with global readers."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Alignment Across Activities",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Every research proposal, publication series, dataset, and public roundtable convened under TDD must demonstrate direct alignment with this Mission and Vision. Work motivated solely by partisan advocacy, commercial promotion, or sensationalism falls outside TDD's mandate."
          }
        ]
      }
    ]
  },
  {
    "slug": "03-statement-of-independence",
    "filename": "03-Statement-of-Independence.docx",
    "docId": "TDD-GOV-03",
    "category": "Governance & Autonomy",
    "appliesTo": "All Staff, Contributors, Advisors & External Partners",
    "title": "Statement of Independence",
    "subtitle": "Clarifies Political, Financial, Governmental, and Editorial Independence of TDD",
    "calloutLabel": "Non-Affiliation Declaration",
    "callout": "The Thuggee and Dacoity Department (TDD) is strictly an independent, non-governmental research institution. TDD does not represent any government, political party, intelligence agency, military unit, or law-enforcement organisation.",
    "sections": [
      {
        "heading": "1. Political and Governmental Independence",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "No State Authority",
                "TDD is not affiliated with, directed by, or acting on behalf of any national government, ministry, parliament, diplomatic mission, military command, intelligence agency, or policing body."
              ],
              [
                "Non-Partisan Standing",
                "TDD holds no affiliation with any political party, electoral campaign, lobbying coalition, or ideological movement."
              ],
              [
                "Name Clarification",
                "Although the name 'Thuggee and Dacoity Department' echoes 19th-century historical nomenclature, TDD makes no claim to statutory powers, investigative authority, or law-enforcement jurisdiction."
              ]
            ]
          }
        ]
      },
      {
        "heading": "2. Editorial and Research Autonomy",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Topic & Methodology Selection",
                "Research questions, analytical frameworks, and conclusions are determined solely by TDD's researchers and editorial leadership."
              ],
              [
                "No Pre-Publication Veto",
                "No external donor, partner organisation, government official, or commercial entity holds authority to inspect, alter, delay, or suppress TDD publications prior to release."
              ],
              [
                "Individual Author Views",
                "Unless explicitly published as an institutional statement, opinions and conclusions belong to their credited authors and do not represent a uniform institutional dogma."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Institutional Integrity in Partnerships and Support",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Academic Collaborations",
                "Any joint seminar, roundtable, or research collaboration with universities or civil institutions must preserve TDD's full editorial independence."
              ],
              [
                "Transparency of Support",
                "TDD does not invent or misrepresent institutional endorsements, partnerships, registrations, or funding sources. Where external support or co-hosting occurs, it shall be transparently disclosed."
              ],
              [
                "Prohibition on Paid Advocacy",
                "TDD never accepts remuneration in exchange for predetermined conclusions, favourable country assessments, or undisclosed promotional content."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Lawful Information Boundary",
        "blocks": [
          {
            "type": "paragraph",
            "text": "TDD conducts research strictly using lawful, publicly accessible records, scholarly literature, open-source datasets, and voluntary expert dialogue. TDD strictly prohibits covert surveillance, unauthorised system access, acquisition of classified or restricted documents, or private-person tracking."
          }
        ]
      }
    ]
  },
  {
    "slug": "04-organisational-structure",
    "filename": "04-Organisational-Structure.docx",
    "docId": "TDD-GOV-04",
    "category": "Institutional Architecture",
    "appliesTo": "Founding Council, Department Chiefs, Editorial Team & Platform Roles",
    "title": "Organisational Structure",
    "subtitle": "Defines Governance Hierarchy, Founding Council, Four Departments, Editorial Roles & Access Boundaries",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Governance Overview",
        "blocks": [
          {
            "type": "paragraph",
            "text": "TDD operates under a unified dual-director Founding Council supported by four specialised operational departments, an editorial and author bench, a dedicated technical Super Administrator for platform security, and public reader accounts."
          }
        ]
      },
      {
        "heading": "2. Founding Council (Executive Leadership)",
        "blocks": [
          {
            "type": "paragraph",
            "text": "The Founding Council comprises two Co-Founders serving as Directors with equal institutional authority and symmetrical access across all research, editorial, publication, outreach, and operational functions:"
          },
          {
            "type": "bullets",
            "items": [
              [
                "Chief Executive Officer (CEO — ceo@thetdd.online)",
                "Co-Founder and Director overseeing institutional direction, Research & OSINT coordination, Outreach & Events, and executive governance alongside the COO."
              ],
              [
                "Chief Operating Officer (COO — coo@thetdd.online)",
                "Co-Founder and Director overseeing Editorial, Programmes & Publications, Operations & Governance, and executive governance alongside the CEO."
              ],
              [
                "Unified Executive Access",
                "Both CEO and COO hold full parity across Articles, Editorial Reviews, Publications, Categories, Tags, Contributors, Intelligence Desk, Country Profiles, Datasets, Events, Registrations, Dispatch Registry, Contact Enquiries, Email Dispatch, Media Library, Website Pages, Navigation, SEO, Analytics, and the Organisation Chart."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Departmental Structure and Role Matrix",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Department / Function",
              "Position & Login",
              "Primary Responsibilities & Scope"
            ],
            "widths": [
              1.8,
              1.85,
              2.82
            ],
            "rows": [
              [
                "Research & OSINT",
                "Research Chief\n(research@thetdd.online)",
                "Oversees Research Articles, Editorial Reviews, Intelligence Desk, Country Profiles, Datasets & Media; sets verification standards."
              ],
              [
                "Research & OSINT",
                "Author\n(author@thetdd.online)",
                "Drafts own manuscripts and uploads supporting media; submits work into editorial review (cannot self-publish directly)."
              ],
              [
                "Outreach & Events",
                "Outreach Chief\n(outreach@thetdd.online)",
                "Manages Events, Registrations, Contact Enquiries (contact@ / media@), Newsletter / Dispatch Registry, and external partnerships."
              ],
              [
                "Editorial, Programmes & Publications",
                "Publications Chief\n(publication@thetdd.online)",
                "Manages formal PDF Publications, Research Papers, Policy Briefs, Monographs, Categories, Tags, SEO, Articles & Review Queue."
              ],
              [
                "Editorial Desk",
                "Editor\n(editor@thetdd.online)",
                "Reviews, edits, approves, schedules, and publishes submitted manuscripts; maintains Categories, Tags, SEO, Country Profiles & Datasets."
              ],
              [
                "Operations & Governance",
                "Operations Chief\n(operations@thetdd.online)",
                "Manages Contributors Directory, Website Pages, Navigation, Analytics, and Editor/Author portal visibility settings."
              ],
              [
                "Platform Governance & Security",
                "Super Administrator\n(superadmin@thetdd.online)",
                "Technical administrator managing Audit Logs, General Settings, onboarding invitations, credential resets, and user role administration."
              ],
              [
                "Public Reading Room",
                "Reader / Subscriber\n(reader@thetdd.online)",
                "Public reader account at /account for article bookmarks and Dispatch Registry preferences (no portal/admin access)."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Contributor Designations",
        "blocks": [
          {
            "type": "paragraph",
            "text": "When formal contributors and researchers are listed in TDD's public directory, verified profiles may carry one of the following institutional designations based on formal appointment: Founder, Director, Research Director, Senior Research Fellow, Research Fellow, Associate Fellow, Visiting Fellow, Research Associate, Guest Contributor, or Editorial Board Member."
          }
        ]
      },
      {
        "heading": "5. Separation of Duties & Editorial Safeguards",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "No Self-Publishing by Authors",
                "Authors prepare drafts and submit them for independent editorial review; publishing authority rests with Editors, Chiefs of Research/Publications, and the Founding Council."
              ],
              [
                "Least-Privilege Security",
                "Technical credential issuance, password resets, and immutable security audit logs are segregated under the Super Administrator role."
              ],
              [
                "Private Registration Data",
                "Contact enquiry details, subscriber records, and private meeting links are restricted to authorised personnel and never exposed publicly."
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "05-code-of-conduct",
    "filename": "05-Code-of-Conduct.docx",
    "docId": "TDD-GOV-05",
    "category": "Institutional Standards",
    "appliesTo": "Founders, Staff, Editors, Authors, Fellows & Event Participants",
    "title": "Code of Conduct",
    "subtitle": "Sets Professional, Ethical, Security, and Collegial Standards for Everyone Associated with TDD",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Purpose and Scope",
        "blocks": [
          {
            "type": "paragraph",
            "text": "This Code of Conduct establishes the baseline behavioural, professional, and ethical standards expected of everyone operating within or representing the Thuggee and Dacoity Department (TDD), including Founding Council members, Department Chiefs, Editors, Authors, Fellows, Guest Contributors, technical administrators, and participants in TDD events."
          }
        ]
      },
      {
        "heading": "2. Core Standards of Conduct",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Intellectual Honesty",
                "Present evidence fairly, acknowledge uncertainty, attribute all sources accurately, and never distort data to fit a preferred conclusion."
              ],
              [
                "Respectful & Rigorous Discourse",
                "Engage ideas, institutions, and opposing viewpoints critically and substantively without personal abuse, harassment, defamation, or discriminatory conduct."
              ],
              [
                "Non-Impersonation & Accuracy of Credentials",
                "Use only verified institutional titles and designation emails (@thetdd.online) for authorised TDD business. Never claim governmental, intelligence, or law-enforcement status."
              ],
              [
                "Respect for Legal Boundaries",
                "Conduct all institutional work strictly within applicable law, avoiding unauthorised system access, doxxing, harassment, or confidential-data misappropriation."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Information Security and Account Hygiene",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Credential Confidentiality",
                "Official login credentials (designation@thetdd.online) are strictly personal to the assigned officeholder and must never be shared or reused on external services."
              ],
              [
                "Onboarding Compliance",
                "Upon onboarding, personnel must rotate temporary passwords immediately and maintain accurate emergency and institutional contact information on their profile."
              ],
              [
                "Confidentiality of Submissions & Enquiries",
                "Unpublished draft manuscripts, peer-review notes, contact enquiries, subscriber data, and private roundtable links must remain strictly confidential."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Public Communications & Media Representation",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Contributors speaking or writing outside TDD must clearly distinguish their personal views from official institutional positions of TDD. Official institutional correspondence and press statements are issued solely through authorised channels (contact@thetdd.online and media@thetdd.online)."
          }
        ]
      },
      {
        "heading": "5. Reporting Violations & Enforcement",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Reporting Mechanism",
                "Concerns regarding misconduct, harassment, ethical breaches, or security violations may be reported confidentially to the Founding Council or Operations via contact@thetdd.online."
              ],
              [
                "Fair Review",
                "Reported concerns shall be reviewed confidentially and impartially, respecting due process for all parties involved."
              ],
              [
                "Remedial Actions",
                "Confirmed breaches may result in formal warnings, manuscript withdrawal, suspension of editorial privileges, deactivation of portal accounts, or termination of institutional association."
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "06-conflict-of-interest-policy",
    "filename": "06-Conflict-of-Interest-Policy.docx",
    "docId": "TDD-GOV-06",
    "category": "Research Integrity",
    "appliesTo": "Founding Council, Editorial Board, Editors, Authors & Contributors",
    "title": "Conflict of Interest Policy",
    "subtitle": "Prevents Financial, Political, Personal, or Institutional Interests from Influencing Research or Editorial Decisions",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Policy Objective",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Credibility in independent research depends on both the reality and the appearance of objectivity. This policy requires the identification, disclosure, and management of actual, potential, or perceived conflicts of interest so personal, political, or financial relationships never compromise TDD's scholarship or editorial judgement."
          }
        ]
      },
      {
        "heading": "2. Types of Conflicts Covered",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Financial Interests",
                "Paid consultancies, advisory fees, equity holdings, retainers, sponsored travel, or grants linked to governments, defence contractors, corporations, or advocacy entities relevant to the subject under review."
              ],
              [
                "Institutional & Official Roles",
                "Current or recent employment, board memberships, governmental appointments, or political party positions connected to an analysed policy or country."
              ],
              [
                "Personal & Familial Relationships",
                "Close personal, familial, or supervisory ties with individuals whose submissions are under editorial evaluation or who are directly profiled in investigative work."
              ],
              [
                "Non-Financial Intellectual Commitments",
                "Formal public advocacy or litigation involvement where impartiality on a specific empirical question could reasonably be questioned."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Mandatory Disclosure Obligations",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "At Submission",
                "Authors and contributors must disclose any relevant funding, institutional ties, or competing interests when submitting manuscripts or datasets to TDD."
              ],
              [
                "Editorial Reviewers & Chiefs",
                "Editors and Department Chiefs must disclose any personal or professional conflict regarding a submitted manuscript prior to participating in review or approval."
              ],
              [
                "Ongoing Updates",
                "Personnel must update disclosures promptly whenever a new advisory, financial, or official commitment arises."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Management and Recusal Measures",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Mandatory Recusal",
                "No Editor, Chief, or Director may approve, edit, or decide the publication outcome of their own manuscript or the work of a close family member or business partner."
              ],
              [
                "Public Disclosure Note",
                "Where an author holds a non-disqualifying relevant affiliation (such as an academic fellowship or prior advisory role), TDD may require an explicit disclosure note alongside the published article or paper."
              ],
              [
                "Reassignment or Declination",
                "Where a conflict cannot be adequately mitigated by disclosure or recusal, the Editorial Desk shall reassign review or decline publication."
              ]
            ]
          }
        ]
      },
      {
        "heading": "5. Non-Disclosure Consequences",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Undisclosed conflicts discovered after publication may result in publication of a mandatory disclosure addendum, formal correction, retraction of the affected work, or suspension of contributor privileges."
          }
        ]
      }
    ]
  },
  {
    "slug": "07-research-ethics-policy",
    "filename": "07-Research-Ethics-Policy.docx",
    "docId": "TDD-GOV-07",
    "category": "Research Methodology & Ethics",
    "appliesTo": "Research & OSINT Team, Authors, Fellows & Dataset Curators",
    "title": "Research Ethics Policy",
    "subtitle": "Defines Acceptable Research Practices, Lawful Open-Source Verification, Data Integrity & AI Governance",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Foundational Research Standards",
        "blocks": [
          {
            "type": "paragraph",
            "text": "All analytical research, country dossiers, datasets, timelines, and OSINT investigations produced by or published through TDD must adhere strictly to rigorous scholarly ethics, lawful sourcing, methodological honesty, and respect for human dignity."
          }
        ]
      },
      {
        "heading": "2. Lawful Sourcing and OSINT Boundaries",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Publicly Accessible Sources Only",
                "Open-source research (OSINT) at TDD uses exclusively lawful, publicly available records, satellite/historical imagery, official legislative archives, court filings, corporate registries, and credible media documentation."
              ],
              [
                "Prohibited Practices",
                "TDD strictly prohibits covert surveillance, hacking or unauthorised computer access, social-engineering/pretexting, interception of private communications, purchasing illicitly leaked private data, doxxing, or tracking private individuals."
              ],
              [
                "Confidence & Corroboration",
                "Every intelligence entry and dataset must record source provenance, verification status, confidence assessment, date accessed, and explicit methodological limitations."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Evidence Integrity and Fact-Hypothesis Separation",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "No Fabrication or Cherry-Picking",
                "Falsifying citations, manipulating statistical series, or suppressing contradictory primary evidence is strictly forbidden."
              ],
              [
                "Distinguishing Fact from Interpretation",
                "Verified public records must never be conflated with uncorroborated allegations, analytical hypotheses, or scenario forecasts."
              ],
              [
                "Source Archiving",
                "Authors must retain accurate bibliographic citations and verification notes for primary materials cited in published articles and monographs."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Protection of Human Subjects & Vulnerable Persons",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Informed Consent",
                "Where interviews or voluntary expert consultations inform research, contributors must obtain informed consent and honour agreed terms regarding attribution or anonymity."
              ],
              [
                "Minimisation of Harm",
                "Researchers must evaluate foreseeable physical, legal, or reputational risks before publishing identifying details or geolocation specifics in sensitive environments."
              ]
            ]
          }
        ]
      },
      {
        "heading": "5. Responsible Use of AI & Analytical Tools",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Human Accountability",
                "Automated tools may assist with drafting, indexing, or preliminary summarisation only under direct human supervision. No automated output may ever be published without human editorial verification."
              ],
              [
                "Zero Invented Citations",
                "Every citation, statistic, legal reference, and date generated or assisted by software tools must be independently verified against original primary sources before submission."
              ],
              [
                "Disclosure",
                "Substantive AI assistance in translation, transcription, or statistical processing shall be transparently documented to the Editorial Desk."
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "08-editorial-policy",
    "filename": "08-Editorial-Policy.docx",
    "docId": "TDD-GOV-08",
    "category": "Publishing & Editorial Standards",
    "appliesTo": "Editorial Board, Publications Chief, Research Chief, Editors & Authors",
    "title": "Editorial Policy",
    "subtitle": "Standards of Independence, Structured Review, Verification, and Editorial Accountability",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Introduction",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Thuggee and Dacoity Department (TDD) is committed to promoting independent research, informed discussion, critical thinking and responsible publication.",
              "Our editorial approach is guided by accuracy, intellectual integrity, transparency and the pursuit of knowledge.",
              "We aim to provide a platform for research papers, analytical articles, historical studies, policy assessments, investigative research and informed perspectives on subjects of academic and public interest."
            ]
          }
        ]
      },
      {
        "heading": "2. Editorial Independence",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "TDD maintains independence in its editorial and publication decisions. All content is evaluated on the basis of its relevance, research quality, factual accuracy and intellectual contribution.",
              "Editorial decisions are not intended to be influenced by political affiliations, commercial interests, personal relationships or external pressure."
            ]
          }
        ]
      },
      {
        "heading": "3. Content Review and Publication Workflow",
        "blocks": [
          {
            "type": "paragraph",
            "text": "All submissions undergo a structured editorial workflow progressing through formal lifecycle stages (Draft, Submitted for Review, Under Editorial Review, Revision Required, Approved, Scheduled, Published, Archived). Review encompasses:"
          },
          {
            "type": "bullets",
            "items": [
              "Assessment of originality, scholarly merit, and programme relevance.",
              "Verification of factual claims, tables, statistics, and primary references.",
              "Evaluation of research methodology, source reliability, and stated limitations.",
              "Review of language clarity, citation formatting (APA, Chicago, MLA), and presentation.",
              "Assessment of compliance with TDD's Editorial Policy, Conflict of Interest Policy, and Research Ethics Policy.",
              "TDD reserves the right to accept, reject, require revision, schedule, or withhold any submission."
            ]
          }
        ]
      },
      {
        "heading": "4. Accuracy and Fact-Checking",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Contributors must rely on credible, verifiable and authoritative sources.",
              "Factual claims must be supported by primary documents, peer-reviewed academic publications, official records, or corroborated open-source evidence.",
              "Published texts explicitly distinguish between established facts, interpretations, allegations, individual opinions, and analytical hypotheses."
            ]
          }
        ]
      },
      {
        "heading": "5. Plagiarism and Originality",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "TDD prohibits plagiarism, fabricated research, falsification of evidence, and unauthorised reproduction of copyrighted material.",
              "All contributors must submit original work and credit prior scholarship and source materials accurately."
            ]
          }
        ]
      },
      {
        "heading": "6. Opinions and Perspectives",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Articles and TDD Perspectives expressing individual arguments or policy assessments represent the views of their credited authors unless expressly designated as an official institutional statement.",
              "Publication does not imply institutional endorsement of every argument or policy recommendation presented."
            ]
          }
        ]
      },
      {
        "heading": "7. Corrections and Editorial Accountability",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "TDD recognises the importance of correcting factual inaccuracies promptly and transparently in accordance with the TDD Corrections Policy.",
              "Readers and contributors may report potential errors or raise editorial concerns through contact@thetdd.online.",
              "Where an error is verified, TDD may issue a correction, clarification, update, or retraction depending on its significance."
            ]
          }
        ]
      },
      {
        "heading": "8. Editorial Authority",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Final publication decisions rest with TDD's authorised editorial leadership (Editors, Publications Chief, Research Chief, and Founding Council).",
              "Authors may never self-publish manuscripts without editorial review and approval.",
              "The editorial team reserves the right to amend, archive, or remove content that violates applicable law, ethical standards, or institutional policy."
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "09-corrections-policy",
    "filename": "09-Corrections-Policy.docx",
    "docId": "TDD-GOV-09",
    "category": "Editorial Accountability",
    "appliesTo": "All Published Articles, Papers, Country Profiles, Datasets & Briefings",
    "title": "Corrections Policy",
    "subtitle": "Establishes Transparent Procedures for Identifying, Reviewing, and Correcting Factual Errors or Issuing Retractions",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Commitment to the Public Record",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Maintaining an accurate institutional archive requires acknowledging mistakes openly rather than altering published records silently. Whenever a factual error, misattribution, broken citation, or methodological flaw is brought to TDD's attention, the Editorial Desk reviews the matter promptly and applies a transparent remedy."
          }
        ]
      },
      {
        "heading": "2. How Errors May Be Reported",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Readers, researchers, subjects of analysis, and contributors may submit correction requests via email to contact@thetdd.online (or through the website Contact Desk), specifying the publication URL/title, the exact passage or data point in question, and supporting documentary evidence where available."
          }
        ]
      },
      {
        "heading": "3. Classification and Remediation Tiers",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Severity Tier",
              "Examples",
              "Action & Disclosure Standard"
            ],
            "widths": [
              1.45,
              2.25,
              2.77
            ],
            "rows": [
              [
                "Minor Typographical / Formatting",
                "Spelling, grammar, punctuation, broken internal anchor, or citation punctuation that does not alter meaning.",
                "Corrected directly in text without a formal correction banner; Amended timestamp updated."
              ],
              [
                "Substantive Factual Correction",
                "Incorrect date, figure, statistical unit, entity name, misquoted source, or geographic/title error.",
                "Text updated promptly with an explicit dated Correction Note appended to the article/publication record explaining what changed."
              ],
              [
                "Clarification / Update",
                "Ambiguous wording or significant post-publication official development requiring context.",
                "Dated Editor's Note added preserving the distinction between original publication date and updated context."
              ],
              [
                "Retraction / Withdrawal",
                "Plagiarism, fabricated evidence, undisclosed disqualifying conflict, or invalid primary data undermining central conclusions.",
                "Article/paper archived or replaced with a formal Retraction Notice stating the grounds for retraction; PDF downloads disabled."
              ]
            ]
          }
        ]
      },
      {
        "heading": "4. Review & Escalation Procedure",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Initial Acknowledgement",
                "Substantive error reports are logged and acknowledged by the Editorial or Outreach Desk."
              ],
              [
                "Verification",
                "An Editor (and where applicable, the Research Chief or Publications Chief) compares the disputed statement against primary archival documentation and consults the original author."
              ],
              [
                "Version History & Audit Trail",
                "Substantive revisions create an editorial version record and audit entry documenting the nature of the amendment."
              ],
              [
                "Right of Reply / Clarification",
                "Where contested public matters involve documented factual disputes, TDD may invite clarifying documentary responses at editorial discretion."
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "10-privacy-policy",
    "filename": "10-Privacy-Policy.docx",
    "docId": "TDD-GOV-10",
    "category": "Legal & Data Protection",
    "appliesTo": "Website Visitors, Subscribers, Event Registrants, Authors & Staff",
    "title": "Privacy Policy",
    "subtitle": "Explains How TDD Collects, Uses, Stores, Protects, and Retains Personal Information",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Introduction",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Thuggee and Dacoity Department (TDD) respects the privacy of its visitors, readers, subscribers, authors and researchers.",
              "This Privacy Policy explains how we collect, use, store, process and protect personal information when individuals access https://www.thetdd.online or interact with our services.",
              "By using our website, you acknowledge this policy. Where consent is legally required, we obtain it through an explicit consent mechanism."
            ]
          }
        ]
      },
      {
        "heading": "2. Information We Collect",
        "blocks": [
          {
            "type": "subheading",
            "text": "A. Personal & Contact Information"
          },
          {
            "type": "bullets",
            "items": [
              "Full name, email address, and optional organisation name submitted voluntarily through contact forms or event registrations.",
              "Account login details for registered readers and institutional staff."
            ]
          },
          {
            "type": "subheading",
            "text": "B. Author, Researcher & Staff Information"
          },
          {
            "type": "bullets",
            "items": [
              "Official designation accounts (@thetdd.online), biographies, research interests, verified qualifications, and manuscripts submitted for editorial review.",
              "Onboarding contact records (phone number, location, emergency contact) kept privately inside restricted administrative profiles and never displayed publicly unless authorised for public contributor pages."
            ]
          },
          {
            "type": "subheading",
            "text": "C. Subscriber & Technical Information"
          },
          {
            "type": "bullets",
            "items": [
              "Email address, optional name, research-interest preferences, verification tokens, and consent timestamps for the Dispatch Registry.",
              "Aggregated page view and publication download metrics, essential security/session cookies, and hashed rate-limiting logs to prevent abuse."
            ]
          }
        ]
      },
      {
        "heading": "3. How We Use Information",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Operate and secure the TDD website, authentication sessions, and editorial publishing workflows.",
              "Process manuscript submissions, event registrations, and contact enquiries.",
              "Deliver double opt-in Dispatch Registry briefings and important operational correspondence.",
              "Prevent automated spam, brute-force attacks, and unauthorised access, and comply with applicable law."
            ]
          }
        ]
      },
      {
        "heading": "4. Sharing, Security, and Retention",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "No Sale of Personal Data",
                "TDD does not sell, rent, or trade personal information to third parties."
              ],
              [
                "Authorised Infrastructure Providers",
                "Data is processed solely through essential hosting, PostgreSQL database/authentication (Supabase), and transactional email delivery (Resend) providers under appropriate access controls."
              ],
              [
                "Security Safeguards",
                "We enforce role-based access control, row-level security policies, encrypted transport (HTTPS/TLS), password hashing, and security audit logging. No online system can guarantee absolute security."
              ],
              [
                "Retention",
                "Personal information is retained only for as long as necessary for the stated institutional purpose or legal compliance, after which it is deleted or anonymised."
              ]
            ]
          }
        ]
      },
      {
        "heading": "5. Your Privacy Rights & Contact",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Subject to applicable law, individuals may request access to, correction of, or erasure of their personal information, withdraw consent, or unsubscribe from briefings at any time.",
              "For privacy-related requests, contact: contact@thetdd.online — Thuggee and Dacoity Department (TDD)."
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "11-terms-of-use",
    "filename": "11-Terms-of-Use.docx",
    "docId": "TDD-GOV-11",
    "category": "Legal & Platform Governance",
    "appliesTo": "All Website Visitors, Registered Readers, Authors & Contributors",
    "title": "Terms of Use",
    "subtitle": "Establishes Conditions Governing Access to and Use of the TDD Website, Publications, and Services",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. Acceptance of Terms & Platform Scope",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "These Terms of Use govern access to and use of https://www.thetdd.online, its publications, datasets, Intelligence Desk records, events, and related services operated by the Thuggee and Dacoity Department (TDD).",
              "By accessing or using the website, you agree to comply with these Terms and all applicable laws."
            ]
          }
        ]
      },
      {
        "heading": "2. User Accounts & Contributor Responsibilities",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "Account Security",
                "Registered users must provide accurate details, keep login credentials strictly confidential, and notify TDD immediately of suspected unauthorised access."
              ],
              [
                "Author Submissions",
                "Authors must ensure submissions are original, properly attributed, truthful, lawful, and compliant with TDD's Editorial Policy and Research Ethics Policy. Registration does not guarantee publication."
              ]
            ]
          }
        ]
      },
      {
        "heading": "3. Acceptable Use",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Visitors and users must not misuse the platform to:"
          },
          {
            "type": "bullets",
            "items": [
              "Distribute unlawful, defamatory, plagiarised, or harmful material or infringe intellectual property rights.",
              "Impersonate TDD, its personnel, or any government or public authority.",
              "Attempt unauthorised access, probe administrative endpoints, bypass rate limits, inject malicious scripts, or disrupt website operations.",
              "Conduct automated scraping or submit fraudulent enquiries, registrations, or spam."
            ]
          }
        ]
      },
      {
        "heading": "4. Intellectual Property & Fair Citation",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Original text, research papers, monographs, visual marks, and compilations published by TDD are protected under applicable copyright and intellectual property laws unless expressly noted otherwise.",
              "Visitors may read, link to, and cite TDD publications for scholarly, educational, and non-commercial reference using the bibliographic citations provided on each record. Commercial reproduction or redistribution requires prior written consent."
            ]
          }
        ]
      },
      {
        "heading": "5. Service Availability, Liability & Governing Law",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              [
                "External Links & Availability",
                "TDD does not control third-party sites linked from research citations and does not guarantee uninterrupted platform availability."
              ],
              [
                "Limitation of Liability",
                "To the fullest extent permitted by applicable law, TDD is not liable for indirect or consequential losses arising from use of the website or reliance on published materials. Nothing herein excludes liability that cannot lawfully be excluded."
              ],
              [
                "Suspension",
                "TDD may suspend or terminate access where users violate these Terms or threaten platform security."
              ],
              [
                "Governing Law",
                "These Terms of Use shall be governed by the laws of India, with disputes subject to the competent courts having jurisdiction over TDD's location."
              ],
              [
                "Contact",
                "Questions regarding these Terms may be directed to contact@thetdd.online."
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "12-research-disclaimer",
    "filename": "12-Research-Disclaimer.docx",
    "docId": "TDD-GOV-12",
    "category": "Legal & Analytical Scope",
    "appliesTo": "All Public Readers, Institutional Visitors & Publication Users",
    "title": "Research Disclaimer",
    "subtitle": "Clarifies the Scope, Analytical Nature, Limitations, and Non-Advisory Status of Published Research",
    "calloutLabel": null,
    "callout": null,
    "sections": [
      {
        "heading": "1. General Information & Nature of Research",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "All content published by Thuggee and Dacoity Department (TDD) — including research papers, analytical articles, historical studies, country profiles, Intelligence Desk entries, datasets, and commentary — is provided strictly for informational, educational, academic, and policy-research purposes.",
              "Research draws on publicly available documentation, academic scholarship, archival records, and stated methodologies. Findings and assessments may evolve as new verified evidence emerges.",
              "While TDD strives for high factual accuracy, no guarantee is made that every record is exhaustive, continuously current, or free from error."
            ]
          }
        ]
      },
      {
        "heading": "2. Facts, Interpretations & Individual Views",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "TDD distinguishes carefully between established public facts, contested historical narratives, research hypotheses, and analytical opinions.",
              "Views expressed by named contributors reflect those authors' analytical conclusions unless expressly identified as an official institutional statement of TDD.",
              "Publication of a paper or perspective does not constitute institutional endorsement of every argument presented."
            ]
          }
        ]
      },
      {
        "heading": "3. No Professional, Legal, Financial or Official Advice",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "Publications, datasets, and country profiles on this platform do not constitute legal, financial, investment, security-operational, medical, or official governmental advice.",
              "Users must consult appropriately qualified professionals before making legal, financial, commercial, or operational decisions."
            ]
          }
        ]
      },
      {
        "heading": "4. Institutional Independence & External Sources",
        "blocks": [
          {
            "type": "bullets",
            "items": [
              "TDD is an independent research think tank and does not represent any government, political party, intelligence agency, armed force, or law-enforcement organisation, nor does it exercise statutory or official investigative powers.",
              "External links, public datasets, and third-party references cited in TDD work remain the responsibility of their originating publishers.",
              "Readers remain solely responsible for evaluating published research and determining its suitability for their own academic or informational purposes."
            ]
          }
        ]
      }
    ]
  }
];
