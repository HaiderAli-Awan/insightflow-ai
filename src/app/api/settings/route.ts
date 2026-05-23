import { NextResponse } from "next/server";
import { getSessionUser, publicUser } from "@/lib/auth";
import { getDb, type ApiKeyRow } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const keys = db
    .prepare<[string], ApiKeyRow>(
      "SELECT * FROM api_keys WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(user.id);

  // Members count: stub since there's no team table; show a stable mock
  const memberSeats = { used: 18, total: 24 };

  return NextResponse.json({
    profile: publicUser(user),
    memberSeats,
    apiKeys: keys.map((k) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.key_prefix,
      keySuffix: k.key_suffix,
      environment: k.environment,
      createdAt: k.created_at,
    })),
  });
}
