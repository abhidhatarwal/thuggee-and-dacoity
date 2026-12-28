import { NextResponse } from "next/server";
import { z } from "zod";
import { canActorAssignRole, canResetCredentialsAndOnboard } from "@/lib/rbac";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { createOrUpdateStaffUser, listUsersAdmin } from "@/lib/services/repository";
import { allRoleEnum, strongPasswordSchema } from "@/lib/validation";

const userSchema = z.object({
  id: z.string().max(80).optional(),
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(120),
  roleSlug: allRoleEnum,
  title: z.string().trim().max(160).optional(),
  department: z.string().trim().max(160).optional(),
  phoneNumber: z.string().trim().max(40).optional(),
  isActive: z.boolean().default(true),
  password: strongPasswordSchema.optional().or(z.literal("")),
});

export async function GET() {
  try {
    await requireModuleAccess("users");
    const users = await listUsersAdmin();
    return NextResponse.json({ users });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to list users." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireModuleAccess("users");
    const body = await req.json().catch(() => null);
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    if (!canActorAssignRole(session.user.roleSlug, parsed.data.roleSlug)) {
      return NextResponse.json(
        { error: "Insufficient permission to create or assign this role." },
        { status: 403 }
      );
    }

    const existingUsers = await listUsersAdmin();
    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const targetUser = existingUsers.find(
      (u) => (parsed.data.id && u.id === parsed.data.id) || u.email.toLowerCase() === cleanEmail
    );
    if (targetUser && !canActorAssignRole(session.user.roleSlug, targetUser.roleSlug)) {
      return NextResponse.json(
        { error: "Insufficient permission to modify this account." },
        { status: 403 }
      );
    }
    if (targetUser && parsed.data.password && !canResetCredentialsAndOnboard(session.user.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admin may reset another user's password." },
        { status: 403 }
      );
    }

    const user = await createOrUpdateStaffUser(session.user, {
      ...parsed.data,
      password: parsed.data.password || undefined,
    });
    return NextResponse.json({ user });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unable to save user record." },
      { status: 500 }
    );
  }
}
