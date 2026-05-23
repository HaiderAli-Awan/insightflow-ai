import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId, newApiKey, newId } from "@/lib/auth";
import { getDb, type ApiKeyRow } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "Production_Main").trim() || "Production_Main";
  const env = body.environment === "sandbox" ? "sandbox" : "production";

  const { prefix, suffix, fullKey } = newApiKey(env);
  const id = newId();

  getDb()
    .prepare(
      `INSERT INTO api_keys (id, user_id, name, key_prefix, key_suffix, environment)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(id, userId, name, prefix, suffix, env);

  // We return the full key ONCE — like a real platform.
  return NextResponse.json({
    apiKey: {
      id,
      name,
      keyPrefix: prefix,
      keySuffix: suffix,
      environment: env,
      fullKey,
    },
  });
}

export async function DELETE(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  const row = db
    .prepare<[string, string], ApiKeyRow>(
      "SELECT * FROM api_keys WHERE id = ? AND user_id = ?"
    )
    .get(id, userId);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  db.prepare("DELETE FROM api_keys WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
