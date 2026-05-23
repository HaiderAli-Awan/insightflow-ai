import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomUUID, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { getDb, type UserRow } from "./db";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    "insightflow-dev-secret-change-me-in-production-please-9f8a7b6c5d"
);

const COOKIE_NAME = "if_session";
const SESSION_DAYS = 7;

// ─── token primitives ───────────────────────────────────────────
export async function createSessionToken(userId: string): Promise<string> {
  return await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(SECRET);
}

export async function verifySessionToken(
  token: string
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return (payload.sub as string) ?? null;
  } catch {
    return null;
  }
}

// ─── cookie helpers ─────────────────────────────────────────────
export async function setSessionCookie(token: string): Promise<void> {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  });
}

export function clearSessionCookie(): void {
  cookies().delete(COOKIE_NAME);
}

export async function getSessionUserId(): Promise<string | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionUser(): Promise<UserRow | null> {
  const id = await getSessionUserId();
  if (!id) return null;
  const db = getDb();
  const row = db
    .prepare<[string], UserRow>("SELECT * FROM users WHERE id = ?")
    .get(id);
  return row ?? null;
}

// ─── password ───────────────────────────────────────────────────
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function checkPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ─── id helpers ─────────────────────────────────────────────────
export function newId(): string {
  return randomUUID();
}

export function newApiKey(env: "production" | "sandbox"): {
  prefix: string;
  suffix: string;
  fullKey: string;
} {
  const prefix = `sk_${env === "production" ? "live" : "test"}_${randomBytes(2).toString("hex")}`;
  const middle = randomBytes(8).toString("hex");
  const suffix = randomBytes(2).toString("hex");
  const fullKey = `${prefix}_${middle}${suffix}`;
  return { prefix, suffix, fullKey };
}

// ─── public-shape helper ────────────────────────────────────────
export function publicUser(u: UserRow) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    bio: u.bio,
    workspaceName: u.workspace_name,
    dataResidency: u.data_residency,
    motionAnim: !!u.motion_anim,
    highDensity: !!u.high_density,
    theme: u.theme,
    twofaEnabled: !!u.twofa_enabled,
    lastSignin: u.last_signin,
    createdAt: u.created_at,
  };
}
export type PublicUser = ReturnType<typeof publicUser>;
