import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/services/auth";
import { updateOwnProfile } from "@/lib/services/repository";
import { profileSelfUpdateSchema } from "@/lib/validation";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  return NextResponse.json({ user: session.user });
}

export async function PATCH(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = profileSelfUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed." },
      { status: 400 }
    );
  }

  if (parsed.data.completeOnboarding && (!parsed.data.phoneNumber || parsed.data.phoneNumber.trim().length < 6)) {
    return NextResponse.json(
      { error: "Primary phone number is required to complete onboarding." },
      { status: 400 }
    );
  }

  try {
    const user = await updateOwnProfile(session.user, {
      ...parsed.data,
      newPassword: parsed.data.newPassword || undefined,
    });
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to update profile." },
      { status: 400 }
    );
  }
}
