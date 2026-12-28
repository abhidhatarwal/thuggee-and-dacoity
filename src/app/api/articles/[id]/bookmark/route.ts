import { NextResponse } from "next/server";
import { AuthError, getCurrentSession, requireRole } from "@/lib/services/auth";
import { listSavedArticleIds, toggleSavedArticle } from "@/lib/services/repository";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ signedIn: false, saved: false });
  }
  const { id } = await context.params;
  const savedIds = await listSavedArticleIds(session.user.id);
  return NextResponse.json({ signedIn: true, saved: savedIds.includes(id) });
}

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole("reader");
    const { id } = await context.params;
    const result = await toggleSavedArticle(session.user.id, id);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to toggle bookmark." }, { status: 500 });
  }
}
