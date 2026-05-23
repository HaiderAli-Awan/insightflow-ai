import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb, type PredictionRow } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare<[string], PredictionRow>(
      "SELECT * FROM predictions WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId);

  // Generate a forecast curve — historical (months 1-9) + predicted (10-12)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const forecast = months.map((m, i) => {
    const isPredicted = i >= 9;
    const base = 6 + i * 0.6 + Math.sin(i * 0.7) * 0.8;
    return {
      month: m,
      historical: isPredicted ? null : Math.round(base * 100) / 100,
      predicted: isPredicted ? Math.round((base + 1.5 + (i - 9) * 0.7) * 100) / 100 : null,
      // Confidence interval (upper / lower)
      ciHigh: isPredicted ? Math.round((base + 2.5 + (i - 9) * 0.9) * 100) / 100 : null,
      ciLow: isPredicted ? Math.round((base + 0.5 + (i - 9) * 0.5) * 100) / 100 : null,
    };
  });

  return NextResponse.json({
    confidence: 94.2,
    confidenceDelta: 2.4,
    projectedRevenue: "$12.8M",
    growthDelta: 18,
    forecast,
    predictions: rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      title: r.title,
      body: r.body,
      value: r.value,
      confidence: r.confidence,
      createdAt: r.created_at,
    })),
  });
}
