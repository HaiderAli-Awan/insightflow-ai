import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

// ─── singleton handle ───────────────────────────────────────────
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "insightflow.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  migrate(_db);
  return _db;
}

// ─── schema ─────────────────────────────────────────────────────
function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id              TEXT PRIMARY KEY,
      email           TEXT UNIQUE NOT NULL,
      password_hash   TEXT NOT NULL,
      full_name       TEXT NOT NULL DEFAULT '',
      bio             TEXT NOT NULL DEFAULT '',
      workspace_name  TEXT NOT NULL DEFAULT 'My Workspace',
      data_residency  TEXT NOT NULL DEFAULT 'us-east',
      motion_anim     INTEGER NOT NULL DEFAULT 1,
      high_density    INTEGER NOT NULL DEFAULT 0,
      theme           TEXT NOT NULL DEFAULT 'dark-logic',
      twofa_enabled   INTEGER NOT NULL DEFAULT 1,
      last_signin     TEXT,
      created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      txn_code    TEXT NOT NULL,
      department  TEXT NOT NULL,
      revenue     REAL NOT NULL,
      status      TEXT NOT NULL DEFAULT 'completed',
      stream      TEXT NOT NULL DEFAULT 'direct',
      occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_txn_user ON transactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_txn_dept ON transactions(department);

    CREATE TABLE IF NOT EXISTS insights (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      kind        TEXT NOT NULL,
      title       TEXT NOT NULL,
      body        TEXT NOT NULL,
      cta_label   TEXT NOT NULL DEFAULT 'View',
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      kind        TEXT NOT NULL,
      title       TEXT NOT NULL,
      body        TEXT NOT NULL,
      value       TEXT NOT NULL,
      confidence  REAL NOT NULL,
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      title       TEXT NOT NULL DEFAULT 'New conversation',
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id              TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role            TEXT NOT NULL,
      content         TEXT NOT NULL,
      chart_json      TEXT,
      created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      name        TEXT NOT NULL,
      key_prefix  TEXT NOT NULL,
      key_suffix  TEXT NOT NULL,
      environment TEXT NOT NULL DEFAULT 'production',
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

// ─── shape types ────────────────────────────────────────────────
export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  bio: string;
  workspace_name: string;
  data_residency: string;
  motion_anim: number;
  high_density: number;
  theme: string;
  twofa_enabled: number;
  last_signin: string | null;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  txn_code: string;
  department: string;
  revenue: number;
  status: string;
  stream: string;
  occurred_at: string;
}

export interface InsightRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  cta_label: string;
  created_at: string;
}

export interface PredictionRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  value: string;
  confidence: number;
  created_at: string;
}

export interface ConversationRow {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
}

export interface MessageRow {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  chart_json: string | null;
  created_at: string;
}

export interface ApiKeyRow {
  id: string;
  user_id: string;
  name: string;
  key_prefix: string;
  key_suffix: string;
  environment: string;
  created_at: string;
}
