import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId, newId } from "@/lib/auth";
import { getDb, type ConversationRow, type MessageRow } from "@/lib/db";
import { generateReply } from "@/lib/ai";

export const runtime = "nodejs";

// ─── GET: list messages for the active (or default) conversation ─────
export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const conversationId = req.nextUrl.searchParams.get("conversationId");

  // Get-or-create the user's "default" conversation
  let convo: ConversationRow | undefined;
  if (conversationId) {
    convo = db
      .prepare<[string, string], ConversationRow>(
        "SELECT * FROM conversations WHERE id = ? AND user_id = ?"
      )
      .get(conversationId, userId);
  } else {
    convo = db
      .prepare<[string], ConversationRow>(
        "SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT 1"
      )
      .get(userId);
    if (!convo) {
      const id = newId();
      db.prepare(
        "INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)"
      ).run(id, userId, "Today's session");
      convo = db
        .prepare<[string], ConversationRow>(
          "SELECT * FROM conversations WHERE id = ?"
        )
        .get(id);
    }
  }

  if (!convo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const messages = db
    .prepare<[string], MessageRow>(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
    )
    .all(convo.id);

  return NextResponse.json({
    conversation: {
      id: convo.id,
      title: convo.title,
      createdAt: convo.created_at,
    },
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      chart: m.chart_json ? JSON.parse(m.chart_json) : null,
      createdAt: m.created_at,
    })),
  });
}

// ─── POST: send a user message, get an assistant reply back ─────────
export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const text = String(body.content || "").trim();
  if (!text) return NextResponse.json({ error: "Empty message" }, { status: 400 });

  const db = getDb();

  // Upsert default conversation
  let convo = db
    .prepare<[string], ConversationRow>(
      "SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT 1"
    )
    .get(userId);
  if (!convo) {
    const id = newId();
    db.prepare(
      "INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)"
    ).run(id, userId, "Today's session");
    convo = db
      .prepare<[string], ConversationRow>(
        "SELECT * FROM conversations WHERE id = ?"
      )
      .get(id)!;
  }

  // Persist user message
  const userMsgId = newId();
  db.prepare(
    "INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)"
  ).run(userMsgId, convo.id, "user", text);

  // Generate + persist assistant reply
  const reply = generateReply(text, userId);
  const aiMsgId = newId();
  db.prepare(
    "INSERT INTO messages (id, conversation_id, role, content, chart_json) VALUES (?, ?, ?, ?, ?)"
  ).run(
    aiMsgId,
    convo.id,
    "assistant",
    reply.content,
    reply.chart ? JSON.stringify(reply.chart) : null
  );

  return NextResponse.json({
    userMessage: {
      id: userMsgId,
      role: "user",
      content: text,
      chart: null,
      createdAt: new Date().toISOString(),
    },
    assistantMessage: {
      id: aiMsgId,
      role: "assistant",
      content: reply.content,
      chart: reply.chart ?? null,
      createdAt: new Date().toISOString(),
    },
  });
}

// ─── DELETE: clear the active conversation ──────────────────────────
export async function DELETE() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const convo = db
    .prepare<[string], ConversationRow>(
      "SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT 1"
    )
    .get(userId);
  if (convo) {
    db.prepare("DELETE FROM messages WHERE conversation_id = ?").run(convo.id);
  }
  return NextResponse.json({ ok: true });
}
