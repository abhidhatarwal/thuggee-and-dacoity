import { NextResponse } from "next/server";
import { z } from "zod";
import { findAuthorizedSender, parseEmailRecipientList } from "@/lib/email-senders";
import { checkRateLimitAsync, hashIpAddress, isSafeHttpOrRelativeUrl } from "@/lib/security";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { listEmailDispatchesAdmin, recordEmailDispatch } from "@/lib/services/repository";

const dispatchSchema = z.object({
  fromEmail: z.string().trim().email(),
  replyTo: z.string().trim().email().optional().or(z.literal("")),
  recipients: z.array(z.string()).min(1, "Select or enter at least one recipient email."),
  subject: z.string().trim().min(3, "Subject is required.").max(200),
  heading: z.string().trim().max(200).optional(),
  bodyText: z.string().trim().min(5, "Message body is required.").max(20000),
  ctaLabel: z.string().trim().max(80).optional(),
  ctaUrl: z
    .string()
    .trim()
    .max(400)
    .optional()
    .refine((v) => !v || isSafeHttpOrRelativeUrl(v), "Invalid link URL."),
});

export async function GET() {
  try {
    const session = await requireModuleAccess("email");
    const dispatches = await listEmailDispatchesAdmin(session.user);
    return NextResponse.json({ dispatches });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to load email dispatches." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireModuleAccess("email");

    const rl = await checkRateLimitAsync(`email-dispatch:${hashIpAddress(session.user.id)}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded. Please wait before sending more emails." }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    const parsed = dispatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    const authorizedSender = findAuthorizedSender(session.user.roleSlug, parsed.data.fromEmail);
    if (!authorizedSender) {
      return NextResponse.json(
        { error: `Your role is not permitted to dispatch email from ${parsed.data.fromEmail}.` },
        { status: 403 }
      );
    }

    const { valid, invalid } = parseEmailRecipientList(parsed.data.recipients);
    if (invalid.length > 0) {
      return NextResponse.json(
        { error: `Invalid email address(es): ${invalid.slice(0, 5).join(", ")}` },
        { status: 400 }
      );
    }
    if (valid.length === 0) {
      return NextResponse.json({ error: "At least one valid recipient email is required." }, { status: 400 });
    }
    if (valid.length > 50) {
      return NextResponse.json(
        { error: "Single dispatch is limited to 50 recipients. Use Dispatch Registry Campaigns for larger mailings." },
        { status: 400 }
      );
    }

    const fromHeader = `${authorizedSender.displayName} <${authorizedSender.email}>`;
    const replyTo = parsed.data.replyTo?.trim() || authorizedSender.email;
    const paragraphs = parsed.data.bodyText
      .split(/\r?\n\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const providerIds: string[] = [];
    const errors: string[] = [];
    let sentCount = 0;
    let queuedCount = 0;

    for (const recipient of valid) {
      const result = await sendInstitutionalEmail({
        kind: "institutional_dispatch",
        to: recipient,
        from: fromHeader,
        replyTo,
        subject: parsed.data.subject,
        previewText: paragraphs[0]?.slice(0, 120) || parsed.data.subject,
        heading: parsed.data.heading?.trim() || parsed.data.subject,
        bodyParagraphs: paragraphs.length > 0 ? paragraphs : [parsed.data.bodyText],
        ctaLabel: parsed.data.ctaLabel?.trim() || undefined,
        ctaUrl: parsed.data.ctaUrl?.trim() || undefined,
        footerNote: `${authorizedSender.department} · Thuggee and Dacoity Department (TDD) — Insight Unveiled.`,
      });

      if (result.status === "sent") {
        sentCount++;
        if (result.providerId) providerIds.push(result.providerId);
      } else if (result.status === "queued_pending_credentials") {
        queuedCount++;
      } else if (result.error) {
        errors.push(`${recipient}: ${result.error}`);
      }
    }

    let finalStatus: "sent" | "partial" | "queued_pending_credentials" | "failed" = "failed";
    if (sentCount === valid.length) {
      finalStatus = "sent";
    } else if (queuedCount === valid.length) {
      finalStatus = "queued_pending_credentials";
    } else if (sentCount > 0) {
      finalStatus = "partial";
    }

    const dispatch = await recordEmailDispatch(session.user, {
      fromAddress: authorizedSender.email,
      recipientEmails: valid,
      recipientCount: valid.length,
      subject: parsed.data.subject,
      bodyMarkdown: parsed.data.bodyText,
      status: finalStatus,
      providerIds,
      errorDetails: errors.length > 0 ? errors.slice(0, 5).join(" | ") : null,
    });

    if (finalStatus === "failed") {
      return NextResponse.json(
        { error: errors[0] || "Email delivery failed via Resend.", dispatch },
        { status: 502 }
      );
    }

    return NextResponse.json({
      dispatch,
      summary: {
        total: valid.length,
        sent: sentCount,
        queued: queuedCount,
        failed: errors.length,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process email dispatch." }, { status: 500 });
  }
}
