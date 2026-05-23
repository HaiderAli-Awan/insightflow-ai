import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSessionToken,
  hashPassword,
  newId,
  publicUser,
  setSessionCookie,
} from "@/lib/auth";
import { seedFreshUser } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim();

    if (!email || !email.includes("@"))
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    if (password.length < 6)
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);
    if (existing)
      return NextResponse.json(
        { error: "An account with that email already exists" },
        { status: 409 }
      );

    const id = newId();
    const hash = await hashPassword(password);
    const nameDefault = fullName || email.split("@")[0];

    db.prepare(
      `INSERT INTO users (id, email, password_hash, full_name, bio, last_signin)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      email,
      hash,
      nameDefault,
      "Head of Strategic Analytics. Focused on implementing high-density AI logic across enterprise pipelines.",
      new Date().toISOString()
    );

    // Bootstrap demo data so the dashboard isn't empty
    seedFreshUser(id);

    const token = await createSessionToken(id);
    await setSessionCookie(token);

    const user = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as Parameters<typeof publicUser>[0];

    return NextResponse.json({ user: publicUser(user) }, { status: 201 });
  } catch (err) {
    console.error("[signup]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
