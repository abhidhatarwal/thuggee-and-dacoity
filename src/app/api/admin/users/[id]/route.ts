import { NextResponse } from "next/server";
import { canActorAssignRole, canActorEditProfile } from "@/lib/rbac";
import { AuthError, requireModuleAccess } from "@/lib/services/auth";
import { getUserByIdAdmin, updateUserProfileAdmin } from "@/lib/services/repository";
import { adminProfileUpdateSchema } from "@/lib/validation";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireModuleAccess("users");
    const { id } = await context.params;
    const user = await getUserByIdAdmin(id);
    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to load profile." }, { status: 500 });
  }
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireModuleAccess("users");
    const { id } = await context.params;
    const target = await getUserByIdAdmin(id);
    if (!target) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    if (!canActorEditProfile(session.user.roleSlug, target.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admin may edit this profile." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    if (parsed.data.roleSlug && !canActorAssignRole(session.user.roleSlug, parsed.data.roleSlug)) {
      return NextResponse.json(
        { error: "Insufficient permission to assign this role." },
        { status: 403 }
      );
    }

    const user = await updateUserProfileAdmin(session.user, id, parsed.data);
    return NextResponse.json({ user });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to update profile." },
      { status: 400 }
    );
  }
}
