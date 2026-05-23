import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dept = req.nextUrl.searchParams.get("dept");
  const stream = req.nextUrl.searchParams.get("stream");

  const db = getDb();

  let where = "WHERE user_id = ?";
  const params: any[] = [userId];
  if (dept && dept !== "all") {
    where += " AND department = ?";
    params.push(dept);
  }
  if (stream && stream !== "all") {
    where += " AND stream = ?";
    params.push(stream);
  }

  const total = db
    .prepare<any[], { sum: number | null; cnt: number }>(
      `SELECT SUM(revenue) AS sum, COUNT(*) AS cnt FROM transactions ${where}`
    )
    .get(...params);

  const last30 = db
    .prepare<any[], { sum: number | null }>(
      `SELECT SUM(revenue) AS sum FROM transactions ${where}
       AND occurred_at >= date('now','-30 day')`
    )
    .get(...params);

  // Distinct department list (always full, regardless of filter)
  const depts = db
    .prepare<[string], { department: string }>(
      "SELECT DISTINCT department FROM transactions WHERE user_id = ? ORDER BY department"
    )
    .all(userId);

  return NextResponse.json({
    totalRevenue: Math.round(total?.sum ?? 0),
    totalRevenueDelta: 12.4,
    conversionRate: 4.82,
    conversionRateDelta: 0.3,
    activeUsers: 82_400,
    activeUsersDelta: 24.8,
    aiEfficiency: 94.2,
    aiEfficiencyDelta: 2.1,
    last30Revenue: Math.round(last30?.sum ?? 0),
    transactionCount: total?.cnt ?? 0,
    departments: depts.map((d) => d.department),
  });
}
