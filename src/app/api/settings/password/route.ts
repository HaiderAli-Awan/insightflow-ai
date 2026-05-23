import { NextRequest, NextResponse } from "next/server";
import {
  checkPassword,
  getSessionUser,
  hashPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");

  if (next.length < 6)
    return NextResponse.json(
      { error: "New password must be at least 6 characters" },
      { status: 400 }
    );

  const ok = await checkPassword(current, user.password_hash);
  if (!ok)
    return NextResponse.json(
      { error: "Current password is incorrect" },
      { status: 400 }
    );

  const hash = await hashPassword(next);
  getDb()
    .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
    .run(hash, user.id);

  return NextResponse.json({ ok: true });
}
