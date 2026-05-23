import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb, type InsightRow } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare<[string], InsightRow>(
      "SELECT * FROM insights WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId);

  return NextResponse.json({
    insights: rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      title: r.title,
      body: r.body,
      ctaLabel: r.cta_label,
      createdAt: r.created_at,
    })),
  });
}
