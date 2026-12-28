export type EmailTemplateCategory =
  | "General"
  | "Onboarding & Team"
  | "Editorial & Research"
  | "Outreach, Media & Events";

export interface OfficialEmailTemplate {
  id: string;
  category: EmailTemplateCategory;
  label: string;
  description: string;
  subject: string;
  heading?: string;
  bodyText: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export const EMAIL_TEMPLATE_CATEGORIES: EmailTemplateCategory[] = [
  "General",
  "Onboarding & Team",
  "Editorial & Research",
  "Outreach, Media & Events",
];

export const OFFICIAL_EMAIL_TEMPLATES: OfficialEmailTemplate[] = [
  {
    id: "blank",
    category: "General",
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
    category: "General",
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
    id: "internal-memo",
    category: "General",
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
  {
    id: "staff-onboarding",
    category: "Onboarding & Team",
    label: "Staff & Department Lead Onboarding",
    description: "Welcome and portal onboarding pack for newly appointed TDD personnel and department leads.",
    subject: "Welcome & Onboarding — Thuggee and Dacoity Department (TDD)",
    heading: "Institutional Onboarding",
    bodyText: [
      "Dear [Full Name],",
      "Welcome to the Thuggee and Dacoity Department (TDD). We are pleased to confirm your appointment to [Department / Role Title].",
      "Your institutional portal credentials have been provisioned under your designated role. Upon signing in, please review our Editorial Policy, Institutional Charter, and Security & Data Handling guidelines.",
      "Please sign in to confirm portal access and rotate your initial password immediately upon first login.",
    ].join("\n\n"),
    ctaLabel: "Sign In to Institutional Portal",
    ctaUrl: "https://www.thetdd.online/auth/login",
  },
  {
    id: "author-onboarding",
    category: "Onboarding & Team",
    label: "Author & Researcher Onboarding",
    description: "Submission standards, citation rules, and portal guide for new TDD authors.",
    subject: "Author Onboarding & Submission Guide — TDD Research Desk",
    heading: "Author Portal Onboarding",
    bodyText: [
      "Dear [Author Name],",
      "Welcome as an authorised Author at the Thuggee and Dacoity Department (TDD).",
      "From your portal workspace you may draft manuscripts, attach verified source citations and datasets, and submit work for Editorial Review. Every submission undergoes source verification and peer review prior to publication.",
      "Key Standards:\n- Ground all analytical claims in verifiable public or primary evidence.\n- Distinguish verified observations clearly from analytical judgements.\n- Provide full bibliographic metadata for APA, Chicago, and MLA export.",
    ].join("\n\n"),
    ctaLabel: "Open Author Portal",
    ctaUrl: "https://www.thetdd.online/admin/articles",
  },
  {
    id: "editor-onboarding",
    category: "Onboarding & Team",
    label: "Editorial Board Onboarding",
    description: "Review rubric and publication governance instructions for new Editors.",
    subject: "Editorial Board Onboarding — Thuggee and Dacoity Department",
    heading: "Editorial Desk Onboarding",
    bodyText: [
      "Dear [Editor Name],",
      "Welcome to the TDD Editorial Board. Your workspace includes access to the Article Repository, Editorial Review Queue, Research Taxonomy, and Official Editorial Dispatch.",
      "Every manuscript passes through structured review stages: Submitted for Review, Under Editorial Review, Revision Required, Approved, Scheduled, and Published.",
      "Please review our Editorial Policy carefully before approving or scheduling any analysis for public release.",
    ].join("\n\n"),
    ctaLabel: "Open Editorial Review Queue",
    ctaUrl: "https://www.thetdd.online/admin/reviews",
  },
  {
    id: "contributor-invite",
    category: "Onboarding & Team",
    label: "Fellow & Contributor Invitation",
    description: "Formal invitation to join the TDD contributor directory or visiting fellowship.",
    subject: "Invitation: Contributing Fellowship — Thuggee and Dacoity Department",
    heading: "Contributor Invitation",
    bodyText: [
      "Dear [Scholar / Practitioner Name],",
      "The Thuggee and Dacoity Department (TDD) would be honoured to welcome you as a [Visiting Fellow / Associate Fellow / Guest Contributor].",
      "To prepare your institutional profile and coordinate upcoming analytical briefings, please share a concise professional biography, areas of research specialisation, and preferred publication timeline.",
      "Our Publications and Research Desks look forward to collaborating with you.",
    ].join("\n\n"),
    ctaLabel: "View Contributors Directory",
    ctaUrl: "https://www.thetdd.online/contributors",
  },
  {
    id: "research-collab",
    category: "Editorial & Research",
    label: "Research Collaboration Invitation",
    description: "Formal outreach inviting joint research, fellowships, or analytical dialogue.",
    subject: "Invitation: Research Collaboration — TDD",
    heading: "Research Collaboration Invitation",
    bodyText: [
      "Dear [Colleague / Scholar Name],",
      "The Thuggee and Dacoity Department (TDD) is an independent research and strategic analysis institution dedicated to geopolitics, national security, OSINT verification, economics, and historical statecraft.",
      "In view of your work on [Topic Area], our Research Desk would welcome an exploratory conversation regarding a joint briefing, working paper, or research exchange.",
      "Please let us know your availability over the coming two weeks so our desk can coordinate an introductory briefing.",
    ].join("\n\n"),
    ctaLabel: "View TDD Research Programmes",
    ctaUrl: "https://www.thetdd.online/research",
  },
  {
    id: "editorial-decision",
    category: "Editorial & Research",
    label: "Manuscript Review Update",
    description: "Editorial status or revision communication for external or internal authors.",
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
    id: "publication-release",
    category: "Editorial & Research",
    label: "New Publication Release Notice",
    description: "Official announcement of a newly released monograph, policy brief, or report.",
    subject: "New Publication: [Publication Title] — TDD",
    heading: "New Institutional Publication",
    bodyText: [
      "Dear [Recipient Name],",
      "The Thuggee and Dacoity Department (TDD) has released a new analytical publication titled \"[Publication Title]\" by [Author(s)].",
      "Executive Summary:\n[Insert concise 2-3 sentence summary of key analytical findings.]",
      "The complete document and bibliographic citation metadata are now available in the TDD Publication Library.",
    ].join("\n\n"),
    ctaLabel: "Read in Publication Library",
    ctaUrl: "https://www.thetdd.online/publications",
  },
  {
    id: "media-statement",
    category: "Outreach, Media & Events",
    label: "Media & Press Desk Response",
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
    id: "media-accreditation",
    category: "Outreach, Media & Events",
    label: "Press Accreditation Confirmation",
    description: "Confirmation of press access for TDD briefings, launches, and roundtables.",
    subject: "Press Accreditation Confirmed: [Briefing / Event Title]",
    heading: "Media Accreditation Notice",
    bodyText: [
      "Dear [Journalist Name],",
      "Your press accreditation request on behalf of [Publication / Outlet] for \"[Briefing / Event Title]\" has been confirmed.",
      "Schedule: [Date · Time & Time Zone]\nEmbargo / Attribution Guidance: [Specify on-the-record / Chatham House Rule]",
      "Should you require advance background documentation or interview scheduling with our research leads, please reply to this desk.",
    ].join("\n\n"),
    ctaLabel: "View Institutional Events",
    ctaUrl: "https://www.thetdd.online/events",
  },
  {
    id: "event-invite",
    category: "Outreach, Media & Events",
    label: "Event / Roundtable Invitation",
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
    id: "event-briefing",
    category: "Outreach, Media & Events",
    label: "Event Joining Instructions",
    description: "Approved attendee confirmation with schedule and private briefing instructions.",
    subject: "Confirmed Access & Joining Brief: [Event Title]",
    heading: "Attendee Joining Instructions",
    bodyText: [
      "Dear [Attendee Name],",
      "Your registration for \"[Event Title]\" is confirmed. Please find your briefing details below:",
      "Date & Time: [Day, Date · Time UTC / IST]\nVenue / Access Link: [Insert Venue or Meeting Link]\nDiscussion Protocol: [On-the-record / Off-the-record]",
      "Please join 10 minutes prior to commencement. Direct queries to our Outreach & Events Desk.",
    ].join("\n\n"),
    ctaLabel: "View Event Page",
    ctaUrl: "https://www.thetdd.online/events",
  },
];
