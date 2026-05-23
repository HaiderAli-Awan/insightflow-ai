import { NextRequest, NextResponse } from "next/server";
import { getDb, type UserRow } from "@/lib/db";
import {
  checkPassword,
  createSessionToken,
  publicUser,
  setSessionCookie,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password)
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );

    const db = getDb();
    const user = db
      .prepare<[string], UserRow>("SELECT * FROM users WHERE email = ?")
      .get(email);
    if (!user)
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );

    const ok = await checkPassword(password, user.password_hash);
    if (!ok)
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );

    db.prepare("UPDATE users SET last_signin = ? WHERE id = ?").run(
      new Date().toISOString(),
      user.id
    );

    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
