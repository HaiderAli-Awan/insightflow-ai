import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb, type TransactionRow } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(5, parseInt(sp.get("limit") || "10", 10)));
  const dept = sp.get("dept");
  const stream = sp.get("stream");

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

  const totalRow = db
    .prepare<any[], { cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM transactions ${where}`
    )
    .get(...params);
  const total = totalRow?.cnt ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const rows = db
    .prepare<any[], TransactionRow>(
      `SELECT * FROM transactions ${where}
       ORDER BY occurred_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, (page - 1) * limit);

  return NextResponse.json({
    page,
    limit,
    total,
    totalPages,
    transactions: rows.map((r) => ({
      id: r.id,
      txnCode: r.txn_code,
      department: r.department,
      revenue: r.revenue,
      status: r.status,
      stream: r.stream,
      occurredAt: r.occurred_at,
    })),
  });
}
