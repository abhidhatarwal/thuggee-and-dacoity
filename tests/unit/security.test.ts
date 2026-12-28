import { describe, expect, it } from "vitest";
import {
  findAuthorizedSender,
  getAllowedDepartmentSenders,
  getContactNotificationRecipient,
  parseEmailRecipientList,
} from "@/lib/email-senders";
import { getRolePortalVisibility, normalizePortalVisibility } from "@/lib/portal-visibility";
import {
  buildCitations,
  canAccessAdminModule,
  canActorAssignRole,
  canResetCredentialsAndOnboard,
  canTransitionArticleStatus,
  checkRateLimitAsync,
  escapeCsvCell,
  extractTocFromMarkdown,
  generateStrongTemporaryPassword,
  hashPassword,
  hasMinimumRole,
  isSafeHttpOrRelativeUrl,
  isSuperAdminRole,
  normalizeRoleSlug,
  renderSafeMarkdownHtml,
  safeJsonLdStringify,
  sanitizeContentDispositionFilename,
  sanitizeInternalRedirectPath,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifyUploadedBinarySignature,
} from "@/lib/security";

describe("Security, RBAC & Editorial Workflow", () => {
  it("enforces role hierarchy and 10 independent profile permissions accurately", () => {
    expect(normalizeRoleSlug("super_admin")).toBe("super_admin");
    expect(normalizeRoleSlug("ceo")).toBe("ceo");
    expect(isSuperAdminRole("super_admin")).toBe(true);
    expect(isSuperAdminRole("ceo")).toBe(false);

    expect(hasMinimumRole("super_admin", "ceo")).toBe(true);
    expect(hasMinimumRole("ceo", "operations")).toBe(true);
    expect(hasMinimumRole("coo", "operations")).toBe(true);
    expect(hasMinimumRole("operations", "ceo")).toBe(false);
    expect(hasMinimumRole("editor", "author")).toBe(true);
    expect(hasMinimumRole("author", "editor")).toBe(false);
    expect(hasMinimumRole("reader", "author")).toBe(false);

    // Super Admin alone creates/manages all 10 roles, onboarding & credential resets
    expect(canResetCredentialsAndOnboard("super_admin")).toBe(true);
    expect(canResetCredentialsAndOnboard("ceo")).toBe(false);
    expect(canResetCredentialsAndOnboard("operations")).toBe(false);

    expect(canActorAssignRole("super_admin", "ceo")).toBe(true);
    expect(canActorAssignRole("super_admin", "coo")).toBe(true);
    expect(canActorAssignRole("ceo", "coo")).toBe(false);
    expect(canActorAssignRole("coo", "operations")).toBe(false);
    expect(canActorAssignRole("operations", "research")).toBe(true);
    expect(canActorAssignRole("operations", "outreach")).toBe(true);
    expect(canActorAssignRole("operations", "publications")).toBe(true);
    expect(canActorAssignRole("operations", "editor")).toBe(true);
    expect(canActorAssignRole("operations", "author")).toBe(true);
    expect(canActorAssignRole("operations", "reader")).toBe(true);
    expect(canActorAssignRole("operations", "operations")).toBe(false);
    expect(canActorAssignRole("operations", "ceo")).toBe(false);
    expect(canActorAssignRole("operations", "super_admin")).toBe(false);
    expect(canActorAssignRole("editor", "author")).toBe(false);

    // Strong temporary password generator meets complexity policy
    const tempPw = generateStrongTemporaryPassword(14);
    expect(tempPw.length).toBeGreaterThanOrEqual(14);
    expect(/[A-Z]/.test(tempPw)).toBe(true);
    expect(/[0-9]/.test(tempPw)).toBe(true);

    // Scoped Department Chief & Audit isolation
    expect(canAccessAdminModule("outreach", "events")).toBe(true);
    expect(canAccessAdminModule("outreach", "articles")).toBe(false);
    expect(canAccessAdminModule("research", "intelligence")).toBe(true);
    expect(canAccessAdminModule("research", "events")).toBe(false);
    expect(canAccessAdminModule("publications", "publications")).toBe(true);
    expect(canAccessAdminModule("publications", "intelligence")).toBe(false);
    expect(canAccessAdminModule("operations", "users")).toBe(true);
    expect(canAccessAdminModule("operations", "audit-logs")).toBe(false);
    expect(canAccessAdminModule("ceo", "audit-logs")).toBe(false);
    expect(canAccessAdminModule("coo", "audit-logs")).toBe(false);
    expect(canAccessAdminModule("super_admin", "audit-logs")).toBe(true);
    expect(canAccessAdminModule("ceo", "org-chart")).toBe(true);
    expect(canAccessAdminModule("coo", "org-chart")).toBe(true);

    // CEO and COO have identical module access across all desks
    expect(canAccessAdminModule("ceo", "publications")).toBe(true);
    expect(canAccessAdminModule("coo", "intelligence")).toBe(true);
    expect(canAccessAdminModule("ceo", "pages")).toBe(true);
    expect(canAccessAdminModule("coo", "events")).toBe(true);
  });

  it("prevents authors and non-editorial chiefs from publishing directly while allowing editorial publishing", () => {
    expect(canTransitionArticleStatus("author", "draft", "submitted_for_review").allowed).toBe(true);
    expect(canTransitionArticleStatus("author", "draft", "published").allowed).toBe(false);
    expect(canTransitionArticleStatus("outreach", "draft", "published").allowed).toBe(false);
    expect(canTransitionArticleStatus("operations", "draft", "published").allowed).toBe(false);
    expect(canTransitionArticleStatus("research", "submitted_for_review", "published").allowed).toBe(true);
    expect(canTransitionArticleStatus("publications", "submitted_for_review", "published").allowed).toBe(true);
    expect(canTransitionArticleStatus("editor", "submitted_for_review", "published").allowed).toBe(true);
    expect(canTransitionArticleStatus("reader", "draft", "submitted_for_review").allowed).toBe(false);
  });

  it("hashes and verifies scrypt passwords safely", () => {
    const hash = hashPassword("TDD-Strong-Pass-2026!");
    expect(verifyPassword("TDD-Strong-Pass-2026!", hash)).toBe(true);
    expect(verifyPassword("Wrong-Password", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens and rejects tampering", () => {
    const token = signSessionToken({
      userId: "u-1",
      email: "editor@thetdd.online",
      roleSlug: "editor",
    });
    const decoded = verifySessionToken(token);
    expect(decoded?.userId).toBe("u-1");
    expect(decoded?.roleSlug).toBe("editor");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("sanitizes unsafe HTML/script injection in Markdown and extracts TOC", () => {
    const md = `## First Heading\n\nSafe paragraph.\n\n<script>alert('xss')</script>\n\n### Subheading`;
    const toc = extractTocFromMarkdown(md);
    expect(toc).toHaveLength(2);
    expect(toc[0].id).toBe("first-heading");
    const html = renderSafeMarkdownHtml(md);
    expect(html).not.toContain("<script>");
    expect(html).toContain('<h2 id="first-heading">First Heading</h2>');

    const numbered = renderSafeMarkdownHtml("8. Availability of Services\n\n9. Limitation of Liability");
    expect(numbered).toContain('<ol start="8">');
  });

  it("builds APA, Chicago, and MLA citations", () => {
    const c = buildCitations({
      authorName: "Dr. Aravind Mehta [Demonstration Profile]",
      title: "Maritime Corridors",
      year: 2026,
      doi: "10.5555/tdd.1",
    });
    expect(c.apa).toContain("Dr. Aravind Mehta (2026). Maritime Corridors.");
    expect(c.chicago).toContain('"Maritime Corridors."');
    expect(c.mla).toContain("2026.");
  });

  it("blocks SVG and MIME-spoofed uploads while accepting valid binary signatures", () => {
    expect(verifyUploadedBinarySignature("application/pdf", Buffer.from("%PDF-1.7\n"))).toBe(true);
    expect(verifyUploadedBinarySignature("application/pdf", Buffer.from("<script>alert(1)</script>"))).toBe(false);
    expect(verifyUploadedBinarySignature("image/png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(verifyUploadedBinarySignature("image/png", Buffer.from("<svg onload=alert(1)>"))).toBe(false);
    expect(verifyUploadedBinarySignature("image/svg+xml", Buffer.from("<svg></svg>"))).toBe(false);
  });

  it("blocks open redirects, unsafe javascript: URLs, CSV formula injection, and JSON-LD tag breakouts", () => {
    expect(sanitizeInternalRedirectPath("/admin/articles")).toBe("/admin/articles");
    expect(sanitizeInternalRedirectPath("//evil.example", "/admin")).toBe("/admin");
    expect(sanitizeInternalRedirectPath("/\\evil.example", "/admin")).toBe("/admin");
    expect(sanitizeInternalRedirectPath("https://evil.example", "/admin")).toBe("/admin");

    expect(isSafeHttpOrRelativeUrl("/research/test")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("https://www.thetdd.online/paper.pdf")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpOrRelativeUrl("data:text/html,<script>")).toBe(false);

    expect(escapeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(escapeCsvCell("+1+1")).toBe(`"'+1+1"`);
    expect(escapeCsvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(escapeCsvCell("Normal Reader")).toBe(`"Normal Reader"`);

    expect(sanitizeContentDispositionFilename('../../evil"\r\n.pdf')).toBe("evil___.pdf");
    expect(safeJsonLdStringify({ title: "</script><script>alert(1)" })).not.toContain("</script>");
  });

  it("enforces checkRateLimitAsync threshold safely in fallback mode", async () => {
    const key = `unit_rl_test_${Date.now()}`;
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(true);
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(true);
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(false);
  });

  it("applies role-scoped portal visibility defaults and sanitizes hidden pages", () => {
    expect(getRolePortalVisibility("ceo").overviewSections).toEqual({
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    });
    expect(getRolePortalVisibility("coo").overviewSections.activitySummary).toBe(true);
    expect(getRolePortalVisibility("operations").overviewSections.recentManuscripts).toBe(false);
    expect(getRolePortalVisibility("research").overviewSections.recentManuscripts).toBe(true);
    expect(getRolePortalVisibility("outreach").overviewSections.recentManuscripts).toBe(false);
    expect(getRolePortalVisibility("publications").overviewSections.recentManuscripts).toBe(true);
    expect(getRolePortalVisibility("editor").overviewSections.metricsGrid).toBe(false);
    expect(getRolePortalVisibility("author").overviewSections.recentManuscripts).toBe(true);
    expect(getRolePortalVisibility("author").overviewSections.activitySummary).toBe(false);

    const sanitized = normalizePortalVisibility({
      author: {
        overviewSections: { activitySummary: true },
        hiddenPages: ["/admin", "/admin/audit-logs", "/admin/media"],
      },
    });
    expect(sanitized.author.overviewSections.activitySummary).toBe(true);
    expect(sanitized.author.hiddenPages).toEqual(["/admin/media"]);
  });

  it("restricts department email senders per role and parses recipient lists cleanly", () => {
    expect(getAllowedDepartmentSenders("super_admin").length).toBeGreaterThanOrEqual(8);
    expect(getAllowedDepartmentSenders("ceo").map((s) => s.email)).toEqual(
      getAllowedDepartmentSenders("coo").map((s) => s.email)
    );
    expect(getAllowedDepartmentSenders("ceo").length).toBe(9);
    expect(getAllowedDepartmentSenders("coo").length).toBe(9);
    expect(findAuthorizedSender("research", "research@thetdd.online")?.email).toBe("research@thetdd.online");
    expect(findAuthorizedSender("research", "ceo@thetdd.online")).toBeNull();
    expect(findAuthorizedSender("outreach", "outreach@thetdd.online")?.email).toBe("outreach@thetdd.online");
    expect(findAuthorizedSender("outreach", "media@thetdd.online")?.email).toBe("media@thetdd.online");
    expect(findAuthorizedSender("publications", "publication@thetdd.online")?.email).toBe("publication@thetdd.online");
    expect(getAllowedDepartmentSenders("author")).toEqual([]);
    expect(getAllowedDepartmentSenders("reader")).toEqual([]);

    const parsed = parseEmailRecipientList([
      "ceo@thetdd.online",
      "external@example.edu, partner@org.in\nCEO@THETDD.ONLINE",
      "not-an-email",
    ]);
    expect(parsed.valid).toEqual(["ceo@thetdd.online", "external@example.edu", "partner@org.in"]);
    expect(parsed.invalid).toEqual(["not-an-email"]);

    // Smart contact category desk routing
    expect(getContactNotificationRecipient("Media Enquiries")).toBe("media@thetdd.online");
    expect(getContactNotificationRecipient("Guest Contributions")).toBe("publication@thetdd.online");
    expect(getContactNotificationRecipient("Internship Applications")).toBe("operations@thetdd.online");
    expect(getContactNotificationRecipient("Research Collaboration")).toBe("research@thetdd.online");
    expect(getContactNotificationRecipient("General Enquiries")).toBe("outreach@thetdd.online");
  });
});
