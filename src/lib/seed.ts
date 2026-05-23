import { getDb } from "./db";
import { newId } from "./auth";

const DEPARTMENTS = [
  "Marketing Cloud",
  "Enterprise Logistics",
  "Consumer Fintech",
  "R&D Advanced",
  "Global Support",
  "Product Strategy",
  "Data Engineering",
  "Customer Success",
];

const STREAMS = ["direct", "enterprise", "self-serve", "partner"];

function randTxnCode(): string {
  const num = Math.floor(8000 + Math.random() * 1500);
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return `#TXN-${num}-${letter}`;
}

function randAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// ─── seed transactions ──────────────────────────────────────────
export function seedTransactions(userId: string, count = 240): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO transactions (id, user_id, txn_code, department, revenue, status, stream, occurred_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = Date.now();
  const insertMany = db.transaction(() => {
    for (let i = 0; i < count; i++) {
      const dept = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
      const stream = STREAMS[Math.floor(Math.random() * STREAMS.length)];
      const revenue = randAmount(500, 350_000);
      // Spread occurrences across the last 60 days
      const offsetMs = Math.floor(Math.random() * 60 * 24 * 3600 * 1000);
      const ts = new Date(now - offsetMs).toISOString();
      stmt.run(
        newId(),
        userId,
        randTxnCode(),
        dept,
        revenue,
        "completed",
        stream,
        ts
      );
    }
  });
  insertMany();
}

// ─── seed insights ──────────────────────────────────────────────
export function seedInsights(userId: string): void {
  const db = getDb();
  const items = [
    {
      kind: "campaign",
      title: "Campaign Analysis",
      body: "TikTok campaigns increased revenue by 18% in the last 72 hours. Recommend increasing budget by $2.5k.",
      cta_label: "Apply Strategy",
    },
    {
      kind: "churn",
      title: "Churn Alert",
      body: "Customer segment 'Legacy Pro' shows a 12% activity drop. Automated re-engagement sequence initiated.",
      cta_label: "Review Segment",
    },
    {
      kind: "performance",
      title: "Performance Boost",
      body: "Inventory turnover is 4x faster when paired with 'Summer 24' bundles. Adjusting automated restock levels.",
      cta_label: "Optimize Stock",
    },
    {
      kind: "anomaly",
      title: "Traffic Spike",
      body: "Unusual traffic spike detected from North America. Recommend adjusting regional server scaling.",
      cta_label: "Scale Now",
    },
    {
      kind: "efficiency",
      title: "Efficiency Alert",
      body: "Ad spend on 'Enterprise' segment is yielding 12% lower ROI than predicted benchmark.",
      cta_label: "Re-allocate",
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO insights (id, user_id, kind, title, body, cta_label)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const tx = db.transaction(() => {
    for (const it of items) {
      stmt.run(newId(), userId, it.kind, it.title, it.body, it.cta_label);
    }
  });
  tx();
}

// ─── seed predictions ───────────────────────────────────────────
export function seedPredictions(userId: string): void {
  const db = getDb();
  const items = [
    {
      kind: "revenue",
      title: "Revenue Forecast (Q4)",
      body: "Optimistic projection driven by EMEA + APAC growth surge. Confidence interval narrows after Nov 12.",
      value: "$12.8M",
      confidence: 94.2,
    },
    {
      kind: "churn",
      title: "12 High-Risk Accounts",
      body: "Pattern detected: usage drop > 20% in the last 14 days across 12 Tier-1 clients.",
      value: "12",
      confidence: 88.6,
    },
    {
      kind: "pipeline",
      title: "+142 Deals Projected",
      body: "Based on current pipeline velocity and conversion rates from the last 90 days.",
      value: "+142",
      confidence: 91.4,
    },
    {
      kind: "ltv",
      title: "$2.4M Potential LTV Lift",
      body: "AI-targeted Enterprise customers are currently undersold; quote uplift available.",
      value: "$2.4M",
      confidence: 86.1,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO predictions (id, user_id, kind, title, body, value, confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const tx = db.transaction(() => {
    for (const it of items) {
      stmt.run(
        newId(),
        userId,
        it.kind,
        it.title,
        it.body,
        it.value,
        it.confidence
      );
    }
  });
  tx();
}

// ─── seed everything for a fresh user ───────────────────────────
export function seedFreshUser(userId: string): void {
  seedTransactions(userId);
  seedInsights(userId);
  seedPredictions(userId);
}
