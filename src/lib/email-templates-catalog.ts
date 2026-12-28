export interface OfficialEmailTemplate {
  id: string;
  label: string;
  description: string;
  subject: string;
  heading?: string;
  bodyText: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export const OFFICIAL_EMAIL_TEMPLATES: OfficialEmailTemplate[] = [
  {
    id: "blank",
    label: "Blank Correspondence",
    description: "Clean empty slate for custom institutional messages.",
    subject: "",
    heading: "",
    bodyText: "",
    ctaLabel: "",
    ctaUrl: "",
  },
  {
    id: "enquiry-reply",
    label: "Enquiry Response",
    description: "Structured reply to incoming public, academic, or institutional enquiries.",
    subject: "Response to Your Enquiry — Thuggee and Dacoity Department",
    heading: "Institutional Correspondence",
    bodyText: [
      "Dear [Recipient Name],",
      "Thank you for writing to the Thuggee and Dacoity Department (TDD). Following review by our relevant desk, we are pleased to respond to your enquiry below:",
      "[Insert detailed response here.]",
      "Should further coordination or documentation be required, please reply directly to this correspondence.",
    ].join("\n\n"),
    ctaLabel: "",
    ctaUrl: "",
  },
  {
    id: "research-collab",
    label: "Research Collaboration",
    description: "Formal outreach inviting joint research, fellowships, or analytical dialogue.",
    subject: "Invitation: Research Collaboration — TDD",
    heading: "Research Collaboration Invitation",
    bodyText: [
      "Dear [Colleague / Scholar Name],",
      "The Thuggee and Dacoity Department (TDD) is an independent research and strategic analysis institution dedicated to geopolitics, national security, OSINT verification, economics, and historical statecraft.",
      "In view of your work on [Topic Area], our Research Desk would welcome an exploratory conversation regarding a joint briefing, working paper, or research exchange.",
      "Please let us know your availability over the coming two weeks so our desk can coordinate a brief introductory call.",
    ].join("\n\n"),
    ctaLabel: "View TDD Research Programmes",
    ctaUrl: "https://www.thetdd.online/research",
  },
  {
    id: "media-statement",
    label: "Media / Press Desk",
    description: "Official response or institutional commentary for journalists and press desks.",
    subject: "Official Response — TDD Press & Media Desk",
    heading: "TDD Media Desk Correspondence",
    bodyText: [
      "Dear [Journalist / Editor Name],",
      "Thank you for contacting the Press & Media Desk of the Thuggee and Dacoity Department (TDD).",
      "Regarding your request on [Subject], please find our formal analytical note below:",
      "[Insert institutional comment or attribution guidance here.]",
      "Please attribute published remarks strictly as noted above. Additional background citations can be shared upon request.",
    ].join("\n\n"),
    ctaLabel: "Browse Published Briefings",
    ctaUrl: "https://www.thetdd.online/publications",
  },
  {
    id: "editorial-decision",
    label: "Manuscript Review Update",
    description: "Editorial status or revision communication for external/internal authors.",
    subject: "Editorial Review Update: [Manuscript Title]",
    heading: "Editorial Board Notice",
    bodyText: [
      "Dear [Author Name],",
      "Our Editorial Desk has completed an initial evaluation of your submitted manuscript, \"[Manuscript Title]\".",
      "[Specify status: Approved for publication / Revisions requested / Clarification required on citations.]",
      "Please review our editorial comments and respond with any updated draft files or source references at your convenience.",
    ].join("\n\n"),
    ctaLabel: "Read Editorial Policy",
    ctaUrl: "https://www.thetdd.online/editorial-policy",
  },
  {
    id: "event-invite",
    label: "Event / Roundtable Invite",
    description: "Formal invitation to a closed-door roundtable, briefing, or public webinar.",
    subject: "Invitation: [Event Title] — Thuggee and Dacoity Department",
    heading: "Institutional Briefing Invitation",
    bodyText: [
      "Dear [Guest Name],",
      "You are cordially invited to attend \"[Event Title]\", hosted by the Thuggee and Dacoity Department (TDD).",
      "Date & Time: [Day, Date · Time UTC / IST]\nFormat: [Online Roundtable / In-Person Venue]",
      "Kindly confirm your attendance via our event registration desk. Private joining details will be issued upon confirmation.",
    ].join("\n\n"),
    ctaLabel: "View Event Details",
    ctaUrl: "https://www.thetdd.online/events",
  },
  {
    id: "internal-memo",
    label: "Internal Department Memo",
    description: "Concise internal directive or coordination notice for TDD staff.",
    subject: "[Internal Memo] Departmental Coordination Update",
    heading: "Internal Memorandum",
    bodyText: [
      "Colleagues,",
      "Please take note of the following operational update from [Department Name]:",
      "1. [Key Action / Deadline]\n2. [Supporting Resource or Review Schedule]",
      "Kindly confirm receipt or flag scheduling conflicts prior to [Date].",
    ].join("\n\n"),
    ctaLabel: "Open Institutional Portal",
    ctaUrl: "https://www.thetdd.online/admin",
  },
];
