import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

const PERIOD_LABELS = {
  W: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  M: ["W1", "W2", "W3", "W4"],
  Y: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
} as const;

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const period = (req.nextUrl.searchParams.get("period") || "W").toUpperCase() as
    | "W"
    | "M"
    | "Y";
  const labels = PERIOD_LABELS[period] ?? PERIOD_LABELS.W;

  const db = getDb();
  // We just bucket transactions by hash of the period for a stable mock.
  // In a real product this would be SQL strftime windowing.
  const rows = db
    .prepare<
      [string],
      { revenue: number; occurred_at: string }
    >("SELECT revenue, occurred_at FROM transactions WHERE user_id = ?")
    .all(userId);

  const buckets = new Array(labels.length).fill(0);
  for (let i = 0; i < rows.length; i++) {
    const idx = i % labels.length;
    buckets[idx] += rows[i].revenue;
  }
  // Normalize to 0..100 for the chart
  const max = Math.max(...buckets, 1);
  const data = labels.map((label, i) => ({
    label,
    value: Math.round((buckets[i] / max) * 100),
    revenue: Math.round(buckets[i]),
  }));

  return NextResponse.json({ period, data });
}
