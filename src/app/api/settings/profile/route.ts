import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId, getSessionUser, publicUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();

  const fields: Record<string, string | number> = {};
  if (typeof body.fullName === "string") fields.full_name = body.fullName.trim();
  if (typeof body.bio === "string") fields.bio = body.bio.trim();
  if (typeof body.workspaceName === "string")
    fields.workspace_name = body.workspaceName.trim();
  if (typeof body.dataResidency === "string")
    fields.data_residency = body.dataResidency.trim();
  if (typeof body.theme === "string") fields.theme = body.theme.trim();
  if (typeof body.motionAnim === "boolean")
    fields.motion_anim = body.motionAnim ? 1 : 0;
  if (typeof body.highDensity === "boolean")
    fields.high_density = body.highDensity ? 1 : 0;

  const keys = Object.keys(fields);
  if (keys.length === 0)
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const setSql = keys.map((k) => `${k} = ?`).join(", ");
  const vals = keys.map((k) => fields[k]);
  db.prepare(`UPDATE users SET ${setSql} WHERE id = ?`).run(...vals, userId);

  const u = await getSessionUser();
  return NextResponse.json({ user: u ? publicUser(u) : null });
}
