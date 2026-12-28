"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Eye, History, Users, X } from "lucide-react";
import type { DepartmentSenderSpec } from "@/lib/email-senders";
import { OFFICIAL_EMAIL_TEMPLATES, type OfficialEmailTemplate } from "@/lib/email-templates-catalog";
import type { ResendDomainStatus } from "@/lib/services/email";
import type { EmailDispatchRecord } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

interface RecipientOption {
  id: string;
  fullName: string;
  email: string;
  roleLabel: string;
  isStaff: boolean;
}

export function EmailDispatchClient({
  allowedSenders,
  internalUsers,
  subscriberEmails,
  initialDispatches,
  domainStatus,
  initialFrom,
  initialTo,
  initialSubject,
}: {
  allowedSenders: DepartmentSenderSpec[];
  internalUsers: RecipientOption[];
  subscriberEmails: Array<{ id: string; email: string; fullName?: string | null }>;
  initialDispatches: EmailDispatchRecord[];
  domainStatus: ResendDomainStatus;
  initialFrom?: string;
  initialTo?: string;
  initialSubject?: string;
}) {
  const router = useRouter();
  const [fromEmail, setFromEmail] = useState(
    initialFrom && allowedSenders.some((s) => s.email === initialFrom)
      ? initialFrom
      : (allowedSenders[0]?.email ?? "")
  );
  const [activeTemplateId, setActiveTemplateId] = useState<string>(initialSubject ? "custom" : "blank");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [externalInput, setExternalInput] = useState(initialTo ?? "");
  const [subject, setSubject] = useState(initialSubject ?? "");
  const [bodyText, setBodyText] = useState("");

  // Optional fields collapsed by default to keep composer clean
  const [showDirectory, setShowDirectory] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [replyTo, setReplyTo] = useState("");
  const [heading, setHeading] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");

  // Right pane: Live Preview vs Sent Log
  const [sideTab, setSideTab] = useState<"preview" | "history">("preview");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [dispatches, setDispatches] = useState<EmailDispatchRecord[]>(initialDispatches);

  const staffOptions = useMemo(() => internalUsers.filter((u) => u.isStaff), [internalUsers]);

  const applyTemplate = (tpl: OfficialEmailTemplate) => {
    setActiveTemplateId(tpl.id);
    setSubject(tpl.subject);
    setHeading(tpl.heading ?? "");
    setBodyText(tpl.bodyText);
    setCtaLabel(tpl.ctaLabel ?? "");
    setCtaUrl(tpl.ctaUrl ?? "");
    if (tpl.ctaLabel || tpl.ctaUrl) {
      setShowOptions(true);
    }
    setFeedback(null);
  };

  const toggleSelectedEmail = (email: string) => {
    const clean = email.trim().toLowerCase();
    setSelectedEmails((prev) =>
      prev.includes(clean) ? prev.filter((item) => item !== clean) : [...prev, clean]
    );
  };

  const addGroup = (emails: string[]) => {
    setSelectedEmails((prev) =>
      Array.from(new Set([...prev, ...emails.map((e) => e.trim().toLowerCase())]))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSending(true);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromEmail,
          replyTo: replyTo.trim() || undefined,
          recipients: [...selectedEmails, externalInput],
          subject,
          heading: heading.trim() || undefined,
          bodyText,
          ctaLabel: ctaLabel.trim() || undefined,
          ctaUrl: ctaUrl.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        dispatch?: EmailDispatchRecord;
        summary?: { total: number; sent: number; queued: number; failed: number };
      };

      if (data.dispatch) {
        setDispatches((prev) => [data.dispatch!, ...prev]);
      }

      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Failed to send email." });
        return;
      }

      const s = data.summary;
      if (s && s.queued > 0 && s.sent === 0) {
        setFeedback({
          type: "ok",
          text: `Dispatch logged for ${s.total} recipient(s). Resend API key is not configured locally so outbound mail was queued without external delivery.`,
        });
      } else {
        setFeedback({
          type: "ok",
          text: `Email dispatched from ${fromEmail} to ${s?.sent ?? 0} of ${s?.total ?? 0} recipient(s).`,
        });
      }
      setSubject("");
      setHeading("");
      setBodyText("");
      setCtaLabel("");
      setCtaUrl("");
      setSelectedEmails([]);
      setExternalInput("");
      setActiveTemplateId("blank");
      setSideTab("history");
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error while dispatching email." });
    } finally {
      setSending(false);
    }
  };

  const selectedSenderSpec = allowedSenders.find((s) => s.email === fromEmail);
  const senderDomain = fromEmail.split("@")[1]?.toLowerCase() ?? "";
  const isSenderDomainVerified = senderDomain ? domainStatus.verifiedDomains.includes(senderDomain) : false;

  const previewParagraphs = useMemo(
    () =>
      bodyText
        .split(/\r?\n\r?\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [bodyText]
  );

  return (
    <div className="space-y-6 text-[#111111]">
      {/* Header + Compact Delivery Status */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
            Department Email Dispatch
          </h1>
          <p className="mt-1 text-xs text-[#4A3522]">
            Send official institutional mail from permitted department addresses to anyone inside or outside TDD.
          </p>
        </div>

        <span
          className={`border px-3 py-1.5 text-[11px] font-bold uppercase ${
            !domainStatus.configured
              ? "border-[#4A3522] bg-[#E4DDD0] text-[#4A3522]"
              : isSenderDomainVerified
                ? "border-[#2C1E12] bg-[#2C1E12] text-[#EDE7DB]"
                : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"
          }`}
        >
          {!domainStatus.configured
            ? "Resend: Local Queue Mode"
            : isSenderDomainVerified
              ? `Resend Verified: ${senderDomain}`
              : `Verify ${senderDomain || "domain"} in Resend Domains`}
        </span>
      </div>

      {/* Clean Template Strip */}
      <div className="border border-[#4A3522] bg-[#E4DDD0] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-bold tracking-wider text-[#2C1E12] uppercase">
            Quick Templates
          </span>
          <span className="text-[11px] text-[#4A3522]">
            {OFFICIAL_EMAIL_TEMPLATES.find((t) => t.id === activeTemplateId)?.description ||
              "Select a preset template to pre-fill your message."}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Email templates">
          {OFFICIAL_EMAIL_TEMPLATES.map((tpl) => {
            const active = activeTemplateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`border px-3 py-1.5 text-[11px] font-bold uppercase transition-colors ${
                  active
                    ? "border-[#2C1E12] bg-[#2C1E12] text-[#EDE7DB]"
                    : "border-[#4A3522]/60 bg-[#EDE7DB] text-[#111111] hover:bg-[#DCD3C4]"
                }`}
              >
                {tpl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean 2-Column Workspace: Composer (Left) + Preview/Sent Log (Right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Composer */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4 border border-[#2C1E12] bg-[#E4DDD0] p-5 sm:p-6">
          {/* Sender */}
          <div>
            <label htmlFor="from-dept-email" className="block text-xs font-bold uppercase text-[#111111]">
              From Department *
            </label>
            <select
              id="from-dept-email"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-semibold"
            >
              {allowedSenders.map((s) => (
                <option key={s.id} value={s.email}>
                  {s.displayName} &lt;{s.email}&gt;
                </option>
              ))}
            </select>
            {selectedSenderSpec && (
              <p className="mt-1 text-[11px] text-[#4A3522]">{selectedSenderSpec.department}</p>
            )}
          </div>

          {/* Clean Recipients Box + Collapsible Directory */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="external-recipients" className="text-xs font-bold uppercase text-[#111111]">
                To (Internal or External Emails) *
              </label>
              <button
                type="button"
                onClick={() => setShowDirectory((v) => !v)}
                aria-expanded={showDirectory}
                className="inline-flex items-center gap-1 border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[10px] font-bold uppercase text-[#111111] hover:bg-[#DCD3C4]"
              >
                <Users className="h-3 w-3" />
                {showDirectory ? "Hide Directory" : "Pick Internal / Subscribers"}
              </button>
            </div>

            {selectedEmails.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border border-[#4A3522]/40 bg-[#EDE7DB] p-2">
                {selectedEmails.map((em) => (
                  <span
                    key={em}
                    className="inline-flex items-center gap-1 border border-[#2C1E12] bg-[#E4DDD0] px-2 py-0.5 text-[11px] font-semibold"
                  >
                    {em}
                    <button
                      type="button"
                      onClick={() => toggleSelectedEmail(em)}
                      aria-label={`Remove ${em}`}
                      className="text-[#4A3522] hover:text-[#111111]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedEmails([])}
                  className="px-1.5 text-[10px] font-bold text-[#4A3522] underline hover:text-[#111111]"
                >
                  Clear all
                </button>
              </div>
            )}

            <input
              id="external-recipients"
              type="text"
              value={externalInput}
              onChange={(e) => setExternalInput(e.target.value)}
              placeholder="Type any email(s) separated by commas (e.g. partner@org.edu, media@news.org)"
              className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />

            {showDirectory && (
              <div className="border border-[#4A3522] bg-[#EDE7DB] p-3 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => addGroup(staffOptions.map((u) => u.email))}
                    className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-1 text-[10px] font-bold uppercase hover:bg-[#DCD3C4]"
                  >
                    + All Staff ({staffOptions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => addGroup(internalUsers.map((u) => u.email))}
                    className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-1 text-[10px] font-bold uppercase hover:bg-[#DCD3C4]"
                  >
                    + All Users ({internalUsers.length})
                  </button>
                  {subscriberEmails.length > 0 && (
                    <button
                      type="button"
                      onClick={() => addGroup(subscriberEmails.map((s) => s.email))}
                      className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-1 text-[10px] font-bold uppercase hover:bg-[#DCD3C4]"
                    >
                      + Active Subscribers ({subscriberEmails.length})
                    </button>
                  )}
                </div>
                <div className="grid max-h-36 gap-1.5 overflow-y-auto sm:grid-cols-2">
                  {internalUsers.map((u) => {
                    const clean = u.email.toLowerCase();
                    const checked = selectedEmails.includes(clean);
                    return (
                      <label key={u.id} className="flex cursor-pointer items-center gap-2 text-[11px]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectedEmail(clean)}
                        />
                        <span className="truncate">
                          <strong>{u.fullName}</strong> · {u.email}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Subject */}
          <div>
            <label htmlFor="email-subject" className="block text-xs font-bold uppercase text-[#111111]">
              Subject *
            </label>
            <input
              id="email-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Institutional correspondence subject"
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-semibold"
            />
          </div>

          {/* Message Body */}
          <div>
            <label htmlFor="email-body" className="block text-xs font-bold uppercase text-[#111111]">
              Message *
            </label>
            <textarea
              id="email-body"
              required
              rows={8}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Write your official correspondence here. Separate paragraphs with blank lines."
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2.5 text-xs leading-relaxed"
            />
          </div>

          {/* Collapsible Optional Settings */}
          <div className="border-t border-[#4A3522]/30 pt-3">
            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              aria-expanded={showOptions}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#4A3522] hover:text-[#111111]"
            >
              {showOptions ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              Optional Banner Heading, Button Link &amp; Reply-To
            </button>

            {showOptions && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="email-heading" className="block text-[10px] font-bold uppercase text-[#4A3522]">
                    Banner Heading
                  </label>
                  <input
                    id="email-heading"
                    value={heading}
                    onChange={(e) => setHeading(e.target.value)}
                    placeholder="Defaults to Subject"
                    className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="reply-to-email" className="block text-[10px] font-bold uppercase text-[#4A3522]">
                    Reply-To Address
                  </label>
                  <input
                    id="reply-to-email"
                    type="email"
                    value={replyTo}
                    onChange={(e) => setReplyTo(e.target.value)}
                    placeholder={fromEmail}
                    className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="email-cta-label" className="block text-[10px] font-bold uppercase text-[#4A3522]">
                    Button Label
                  </label>
                  <input
                    id="email-cta-label"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="e.g. Read Briefing"
                    className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="email-cta-url" className="block text-[10px] font-bold uppercase text-[#4A3522]">
                    Button Link URL
                  </label>
                  <input
                    id="email-cta-url"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://www.thetdd.online/..."
                    className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={sending}
              className="border border-[#2C1E12] bg-[#2C1E12] px-6 py-2.5 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
            >
              {sending ? "Sending..." : "Send Official Email"}
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`border p-3 text-xs font-bold ${
                feedback.type === "ok"
                  ? "border-[#2C1E12] bg-[#EDE7DB] text-[#111111]"
                  : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </form>

        {/* Right Pane: Live Preview / Sent Log */}
        <div className="lg:col-span-5 flex flex-col border border-[#2C1E12] bg-[#E4DDD0]">
          <div className="flex border-b border-[#2C1E12]">
            <button
              type="button"
              onClick={() => setSideTab("preview")}
              className={`flex flex-1 items-center justify-center gap-1.5 px-4 py-3 text-xs font-bold uppercase transition-colors ${
                sideTab === "preview"
                  ? "bg-[#2C1E12] text-[#EDE7DB]"
                  : "bg-[#E4DDD0] text-[#111111] hover:bg-[#DCD3C4]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Live Preview
            </button>
            <button
              type="button"
              onClick={() => setSideTab("history")}
              className={`flex flex-1 items-center justify-center gap-1.5 border-l border-[#2C1E12] px-4 py-3 text-xs font-bold uppercase transition-colors ${
                sideTab === "history"
                  ? "bg-[#2C1E12] text-[#EDE7DB]"
                  : "bg-[#E4DDD0] text-[#111111] hover:bg-[#DCD3C4]"
              }`}
            >
              <History className="h-3.5 w-3.5" /> Sent Log ({dispatches.length})
            </button>
          </div>

          <div className="flex-1 p-5">
            {sideTab === "preview" ? (
              <div className="border border-[#2C1E12] bg-[#EDE7DB]">
                <div className="border-b border-[#111111] bg-[#2C1E12] px-4 py-3 text-[#EDE7DB]">
                  <p className="text-[9px] tracking-[0.2em] text-[#CFC0A3] uppercase">
                    TDD · INSIGHT UNVEILED
                  </p>
                  <p className="mt-0.5 text-xs font-bold tracking-wider uppercase">
                    Thuggee and Dacoity Department
                  </p>
                </div>
                <div className="space-y-3 p-4 text-xs">
                  <p className="text-[10px] text-[#4A3522]">
                    From: <strong className="text-[#111111]">{fromEmail}</strong>
                  </p>
                  <h2 className="font-serif-display text-base font-bold text-[#111111]">
                    {heading.trim() || subject.trim() || "Email Subject Preview"}
                  </h2>
                  {previewParagraphs.length === 0 ? (
                    <p className="italic text-[#4A3522]">
                      Choose a template above or begin typing your message to preview it here.
                    </p>
                  ) : (
                    <div className="space-y-2.5 leading-relaxed text-[#111111]">
                      {previewParagraphs.map((p, idx) => (
                        <p key={idx} className="whitespace-pre-line">{p}</p>
                      ))}
                    </div>
                  )}
                  {ctaLabel.trim() && ctaUrl.trim() && (
                    <div className="pt-2">
                      <span className="inline-block border border-[#111111] bg-[#2C1E12] px-4 py-2 text-[10px] font-bold text-[#EDE7DB] uppercase">
                        {ctaLabel}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-[#4A3522]/40 pt-2.5 text-[10px] text-[#4A3522]">
                    {selectedSenderSpec?.department} · Thuggee and Dacoity Department (TDD) — Insight Unveiled.
                  </div>
                </div>
              </div>
            ) : dispatches.length === 0 ? (
              <p className="text-xs text-[#4A3522]">No official department emails dispatched yet.</p>
            ) : (
              <ul className="divide-y divide-[#4A3522]/30 border border-[#4A3522]/50 bg-[#EDE7DB] text-xs">
                {dispatches.map((d) => (
                  <li key={d.id} className="p-3 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#111111]">{d.subject}</span>
                      <span className="border border-[#4A3522] bg-[#E4DDD0] px-1.5 py-0.5 text-[9px] font-bold uppercase">
                        {d.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4A3522]">
                      From {d.fromAddress} → {d.recipientCount} recipient(s) · {formatInstitutionalDate(d.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
