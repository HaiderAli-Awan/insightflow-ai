// ─────────────────────────────────────────────────────────────────
// Mock AI engine
// Pattern-matches on the user's prompt and returns a realistic-looking
// reply, optionally with a small chart payload that the UI can render.
// Keeps the demo fully offline; swap with a real LLM call later.
// ─────────────────────────────────────────────────────────────────

import { getDb, type TransactionRow } from "./db";

export interface ChartPayload {
  type: "bars" | "line";
  label: string;
  delta: string;
  // 5 data points (months / weeks)
  points: { x: string; y: number }[];
  highlightIdx?: number;
}

export interface AssistantReply {
  content: string;
  chart?: ChartPayload;
}

// ─── helpers ────────────────────────────────────────────────────
function aggregateRevenueByDept(userId: string) {
  const db = getDb();
  return db
    .prepare<
      [string],
      { department: string; total: number; count: number }
    >(
      `SELECT department,
              SUM(revenue) AS total,
              COUNT(*) AS count
       FROM transactions
       WHERE user_id = ?
       GROUP BY department
       ORDER BY total DESC`
    )
    .all(userId);
}

function topRecentTransactions(userId: string, limit = 5): TransactionRow[] {
  const db = getDb();
  return db
    .prepare<[string, number], TransactionRow>(
      `SELECT * FROM transactions
       WHERE user_id = ?
       ORDER BY occurred_at DESC
       LIMIT ?`
    )
    .all(userId, limit);
}

function fmtMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}

// ─── main responder ─────────────────────────────────────────────
export function generateReply(prompt: string, userId: string): AssistantReply {
  const p = prompt.toLowerCase().trim();

  // ── sales / revenue / Q3 / Q4 trajectory ──
  if (
    /\b(sales|revenue|q[1-4]|growth|trajectory|performance)\b/.test(p) ||
    /trend|forecast|projection|outlook/.test(p)
  ) {
    const months = ["May", "Jun", "Jul", "Aug", "Sep"];
    const base = 60 + Math.random() * 10;
    const points = months.map((m, i) => ({
      x: m,
      y: Math.round(base + i * 6 + (Math.random() * 8 - 4)),
    }));
    return {
      content:
        "Processing data from global ERP nodes... Analysis complete.\n\nWe saw a significant surge in the EMEA and APAC sectors during September. Overall growth has stabilized at 12.4% MoM, with August leading on net-new revenue. APAC mid-market expansion remains the strongest signal.",
      chart: {
        type: "bars",
        label: "Sales Growth",
        delta: "+12.4%",
        points,
        highlightIdx: 3,
      },
    };
  }

  // ── department / by team breakdown ──
  if (/\b(department|team|breakdown|by dept|segment)\b/.test(p)) {
    const rows = aggregateRevenueByDept(userId).slice(0, 5);
    if (rows.length === 0) {
      return {
        content:
          "I couldn't find any transactional data yet. Once your ERP nodes start streaming in, I'll be able to deliver department-level insights here.",
      };
    }
    const top = rows[0];
    const lines = rows
      .map((r) => `• ${r.department}: ${fmtMoney(r.total)} (${r.count} txns)`)
      .join("\n");
    return {
      content: `Top revenue contributors across your departments:\n\n${lines}\n\n${top.department} is leading with ${fmtMoney(
        top.total
      )} — that's roughly ${(
        (top.total / rows.reduce((s, r) => s + r.total, 0)) *
        100
      ).toFixed(1)}% of total revenue.`,
      chart: {
        type: "bars",
        label: "Revenue by Department",
        delta: fmtMoney(top.total),
        points: rows.map((r) => ({
          x: r.department.split(" ")[0].slice(0, 4).toUpperCase(),
          y: Math.round((r.total / top.total) * 100),
        })),
        highlightIdx: 0,
      },
    };
  }

  // ── churn ──
  if (/\b(churn|retention|cancellation|drop[- ]?off)\b/.test(p)) {
    return {
      content:
        "Churn risk model is reporting 12 high-risk accounts in the Tier-1 segment. Pattern: usage drop > 20% in the last 14 days. Re-engagement playbook armed but not yet fired — you can trigger from the Predictions tab or let auto-mode handle it after the 24h confirmation window.",
      chart: {
        type: "line",
        label: "Churn Risk Index",
        delta: "-4.0%",
        points: [
          { x: "W1", y: 38 },
          { x: "W2", y: 41 },
          { x: "W3", y: 36 },
          { x: "W4", y: 28 },
          { x: "W5", y: 24 },
        ],
        highlightIdx: 4,
      },
    };
  }

  // ── customers / segments ──
  if (/\b(customer|segment|cohort|user|client)\b/.test(p)) {
    return {
      content:
        "Customer mix this period: Enterprise 42.5%, SMB 31.2%, Trial 26.3%. Premium-tier penetration is at 62% — a 4-point lift from last quarter. The 'Legacy Pro' cohort needs attention; activity is down 12% and re-engagement is already running.",
    };
  }

  // ── greetings / generic ──
  if (/^(hi|hey|hello|yo|sup)\b/.test(p)) {
    return {
      content:
        "InsightFlow online. I can analyze sales velocity, project revenue, surface churn risk, and break down departmental performance. What do you want to look at?",
    };
  }

  // ── help ──
  if (/\b(help|what can you do|capabilities|commands)\b/.test(p)) {
    return {
      content:
        "I can help with:\n\n• Sales & revenue analysis (try: 'show Q3 sales trajectory')\n• Department breakdowns ('revenue by department')\n• Churn forecasting ('any churn risk?')\n• Customer segments ('how is Enterprise doing?')\n• Predictions ('forecast Q4 revenue')\n\nPoint me at a metric and I'll narrate it.",
    };
  }

  // ── recent transactions ──
  if (/\b(transaction|recent|latest|deals|sales activity)\b/.test(p)) {
    const txns = topRecentTransactions(userId, 5);
    const lines = txns
      .map((t) => `• ${t.txn_code} — ${t.department} — ${fmtMoney(t.revenue)}`)
      .join("\n");
    return {
      content: `Latest 5 transactions across your workspace:\n\n${lines}\n\nWant me to drill into a specific department or time window?`,
    };
  }

  // ── fallback ──
  return {
    content:
      "I parsed your request but my high-confidence answer set is empty for that topic. Try framing it around revenue, churn, customer segments, or department performance — that's where my live signal is strongest right now.",
  };
}
