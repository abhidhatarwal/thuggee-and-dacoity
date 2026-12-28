"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DepartmentSenderSpec } from "@/lib/email-senders";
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
  const [replyTo, setReplyTo] = useState("");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [externalInput, setExternalInput] = useState(initialTo ?? "");
  const [subject, setSubject] = useState(initialSubject ?? "");
  const [heading, setHeading] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [dispatches, setDispatches] = useState<EmailDispatchRecord[]>(initialDispatches);

  const staffOptions = useMemo(() => internalUsers.filter((u) => u.isStaff), [internalUsers]);

  const toggleSelectedEmail = (email: string) => {
    const clean = email.trim().toLowerCase();
    setSelectedEmails((prev) =>
      prev.includes(clean) ? prev.filter((item) => item !== clean) : [...prev, clean]
    );
  };

  const addGroup = (emails: string[]) => {
    setSelectedEmails((prev) => Array.from(new Set([...prev, ...emails.map((e) => e.trim().toLowerCase())])));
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

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
          Department Email Dispatch
        </h1>
        <p className="mt-1 text-xs text-[#4A3522]">
          Send official correspondence from permitted TDD department addresses to internal staff, registered readers, or any external recipient.
        </p>
      </div>

      {/* Domain & Resend Delivery Notice */}
      {domainStatus.configured ? (
        <div
          className={`border p-4 text-xs ${
            isSenderDomainVerified
              ? "border-[#2C1E12] bg-[#E4DDD0] text-[#111111]"
              : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"
          }`}
        >
          {isSenderDomainVerified ? (
            <p>
              <strong>Resend Active:</strong> Sending domain <code>{senderDomain}</code> is verified and ready for external delivery.
            </p>
          ) : (
            <p>
              <strong>Resend Domain Verification Required:</strong> Your <code>RESEND_API_KEY</code> is configured, but{" "}
              <code>{senderDomain || "thetdd.org"}</code> is not yet verified in Resend Domains{" "}
              {domainStatus.verifiedDomains.length > 0
                ? `(verified: ${domainStatus.verifiedDomains.join(", ")})`
                : "(no verified custom domains found)"}
              . Add &amp; verify your sending domain in Resend DNS settings so external recipients receive emails from department addresses.
            </p>
          )}
        </div>
      ) : (
        <div className="border border-[#4A3522] bg-[#E4DDD0] p-4 text-xs text-[#4A3522]">
          <strong>Local / Pending Resend Mode:</strong> Set <code>RESEND_API_KEY</code> in environment variables for live outbound Resend delivery.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 border border-[#4A3522] bg-[#E4DDD0] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="from-dept-email" className="block text-xs font-bold uppercase text-[#111111]">
              From Department Email *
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
              <p className="mt-1 text-[11px] text-[#4A3522]">Department: {selectedSenderSpec.department}</p>
            )}
          </div>

          <div>
            <label htmlFor="reply-to-email" className="block text-xs font-bold uppercase text-[#111111]">
              Reply-To Email (Optional)
            </label>
            <input
              id="reply-to-email"
              type="email"
              value={replyTo}
              onChange={(e) => setReplyTo(e.target.value)}
              placeholder={fromEmail || "reply@thetdd.org"}
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Internal Recipients Picker */}
        <div className="space-y-2 border-t border-[#4A3522]/30 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[#111111]">
              Select Organisation Recipients ({selectedEmails.length} selected)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => addGroup(staffOptions.map((u) => u.email))}
                className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold uppercase hover:bg-[#DCD3C4]"
              >
                + All Staff ({staffOptions.length})
              </button>
              <button
                type="button"
                onClick={() => addGroup(internalUsers.map((u) => u.email))}
                className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold uppercase hover:bg-[#DCD3C4]"
              >
                + All Registered Users ({internalUsers.length})
              </button>
              {subscriberEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => addGroup(subscriberEmails.map((s) => s.email))}
                  className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold uppercase hover:bg-[#DCD3C4]"
                >
                  + Active Dispatch Subscribers ({subscriberEmails.length})
                </button>
              )}
              {selectedEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedEmails([])}
                  className="border border-[#4A3522]/60 bg-[#EDE7DB] px-2.5 py-1 text-[11px] text-[#4A3522] uppercase hover:text-[#111111]"
                >
                  Clear Selection
                </button>
              )}
            </div>
          </div>

          <div className="grid max-h-44 gap-2 overflow-y-auto border border-[#4A3522]/40 bg-[#EDE7DB] p-3 sm:grid-cols-2 lg:grid-cols-3">
            {internalUsers.map((u) => {
              const clean = u.email.toLowerCase();
              const checked = selectedEmails.includes(clean);
              return (
                <label key={u.id} className="flex cursor-pointer items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelectedEmail(clean)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 truncate">
                    <span className="font-bold text-[#111111]">{u.fullName}</span>{" "}
                    <span className="text-[10px] text-[#4A3522] uppercase">({u.roleLabel})</span>
                    <br />
                    <span className="text-[11px] text-[#4A3522]">{u.email}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* External Recipients */}
        <div>
          <label htmlFor="external-recipients" className="block text-xs font-bold uppercase text-[#111111]">
            External or Additional Email Addresses (Any organisation or individual)
          </label>
          <textarea
            id="external-recipients"
            rows={2}
            value={externalInput}
            onChange={(e) => setExternalInput(e.target.value)}
            placeholder="partner@university.edu, press@publication.org (separate multiple emails by comma or new line)"
            className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
          />
        </div>

        {/* Email Content */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email-subject" className="block text-xs font-bold uppercase text-[#111111]">
              Subject *
            </label>
            <input
              id="email-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Institutional briefing / correspondence subject"
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="email-heading" className="block text-xs font-bold uppercase text-[#111111]">
              Email Banner Heading (Optional)
            </label>
            <input
              id="email-heading"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder="Defaults to Subject"
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email-body" className="block text-xs font-bold uppercase text-[#111111]">
            Message Body *
          </label>
          <textarea
            id="email-body"
            required
            rows={6}
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            placeholder="Write your official correspondence here. Separate paragraphs with blank lines."
            className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs leading-relaxed"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email-cta-label" className="block text-xs font-bold uppercase text-[#111111]">
              Action Button Label (Optional)
            </label>
            <input
              id="email-cta-label"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="e.g. Read Full Publication"
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="email-cta-url" className="block text-xs font-bold uppercase text-[#111111]">
              Action Button Link (Optional)
            </label>
            <input
              id="email-cta-url"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              placeholder="https://www.thetdd.online/publications/..."
              className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={sending}
            className="border border-[#2C1E12] bg-[#2C1E12] px-5 py-2.5 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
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

      {/* Sent Dispatches Ledger */}
      <div className="space-y-3">
        <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider text-[#111111] uppercase">
          Recent Department Email Dispatches
        </h2>
        {dispatches.length === 0 ? (
          <p className="text-xs text-[#4A3522]">No official department emails dispatched yet.</p>
        ) : (
          <div className="overflow-x-auto border border-[#4A3522] bg-[#EDE7DB]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2C1E12] text-[#EDE7DB] uppercase">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">From</th>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Recipients</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A3522]/25">
                {dispatches.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-[#4A3522]">{formatInstitutionalDate(d.createdAt)}</td>
                    <td className="px-4 py-2.5 font-semibold">{d.fromAddress}</td>
                    <td className="px-4 py-2.5 font-bold text-[#111111]">{d.subject}</td>
                    <td className="px-4 py-2.5 text-[#2C1E12]">
                      {d.recipientCount} ({d.recipientEmails.slice(0, 2).join(", ")}
                      {d.recipientEmails.length > 2 ? ` +${d.recipientEmails.length - 2}` : ""})
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-0.5 text-[10px] font-bold uppercase">
                        {d.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
