import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    premium: 62,
    segments: [
      { label: "Enterprise", value: 42.5, color: "#89ceff" },
      { label: "SMB", value: 31.2, color: "#ddb7ff" },
      { label: "Trial", value: 26.3, color: "#3e4850" },
    ],
  });
}
