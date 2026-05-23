"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

interface Profile {
  id: string;
  email: string;
  fullName: string;
  bio: string;
  workspaceName: string;
  dataResidency: string;
  motionAnim: boolean;
  highDensity: boolean;
  theme: string;
  twofaEnabled: boolean;
  lastSignin: string | null;
}

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  keySuffix: string;
  environment: string;
  createdAt: string;
}

interface SettingsData {
  profile: Profile;
  memberSeats: { used: number; total: number };
  apiKeys: ApiKey[];
}

const RESIDENCY_OPTIONS = [
  { value: "us-east", label: "US-East (Virginia)" },
  { value: "us-west", label: "US-West (Oregon)" },
  { value: "eu-west", label: "EU-West (Ireland)" },
  { value: "ap-south", label: "AP-South (Singapore)" },
];

const THEMES = [
  {
    value: "luminous-light",
    label: "Luminous Light",
    bg: "bg-white",
    text: "text-black",
  },
  {
    value: "dark-logic",
    label: "Dark Logic",
    bg: "bg-surface-container-low",
    text: "text-primary",
  },
  {
    value: "cyber-neon",
    label: "Cyber Neon",
    bg: "bg-gradient-to-br from-fuchsia-900 to-purple-900",
    text: "text-fuchsia-300",
  },
];

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [profileForm, setProfileForm] = useState<Partial<Profile>>({});
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [showPwForm, setShowPwForm] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    const res = await fetch("/api/settings");
    if (res.ok) {
      const d: SettingsData = await res.json();
      setData(d);
      setProfileForm(d.profile);
    }
  }

  async function saveProfile() {
    setSavingProfile(true);
    setProfileMessage(null);
    const res = await fetch("/api/settings/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setProfileMessage("Saved");
      setTimeout(() => setProfileMessage(null), 2500);
      await refresh();
    } else {
      const d = await res.json();
      setProfileMessage(d.error || "Save failed");
    }
    setSavingProfile(false);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPw(true);
    setPwMessage(null);
    const res = await fetch("/api/settings/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const d = await res.json();
    if (res.ok) {
      setPwMessage("Password updated.");
      setPwForm({ currentPassword: "", newPassword: "" });
      setShowPwForm(false);
    } else {
      setPwMessage(d.error || "Password change failed");
    }
    setSavingPw(false);
  }

  async function generateKey(env: "production" | "sandbox") {
    const res = await fetch("/api/settings/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: env === "production" ? "Production_Main" : "Staging_Sandbox",
        environment: env,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setRevealedKey(d.apiKey.fullKey);
      await refresh();
    }
  }

  async function revokeKey(id: string) {
    if (!confirm("Revoke this API key? This cannot be undone.")) return;
    await fetch(`/api/settings/api-keys?id=${id}`, { method: "DELETE" });
    await refresh();
  }

  if (!data) {
    return (
      <section className="p-lg space-y-lg">
        <div className="neo-glass rounded-xl p-xl h-32 animate-pulse" />
        <div className="neo-glass rounded-xl p-xl h-64 animate-pulse" />
      </section>
    );
  }

  const seatsPct = (data.memberSeats.used / data.memberSeats.total) * 100;

  return (
    <section className="p-lg space-y-lg max-w-4xl mx-auto animate-fade-in">
      {/* ── Profile ─────────────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg">
        <div className="flex items-center justify-between mb-lg">
          <h3 className="text-headline-md font-headline-md flex items-center gap-sm">
            <Icon name="account_circle" className="text-primary" />
            Profile Settings
          </h3>
          <button
            onClick={saveProfile}
            disabled={savingProfile}
            className="px-md py-xs rounded-full bg-primary/10 border border-primary/30 text-primary text-label-caps hover:bg-primary/20 transition-all disabled:opacity-60"
          >
            {savingProfile
              ? "Saving..."
              : profileMessage === "Saved"
                ? "✓ Saved"
                : "Save Changes"}
          </button>
        </div>
        <div className="space-y-md">
          <Field label="Full Name">
            <input
              type="text"
              value={profileForm.fullName || ""}
              onChange={(e) =>
                setProfileForm((f) => ({ ...f, fullName: e.target.value }))
              }
              className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60 text-body-base"
            />
          </Field>
          <Field label="Email Address">
            <input
              type="email"
              value={data.profile.email}
              disabled
              className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/20 text-body-base text-on-surface-variant cursor-not-allowed"
            />
          </Field>
          <Field label="Professional Bio">
            <textarea
              value={profileForm.bio || ""}
              onChange={(e) =>
                setProfileForm((f) => ({ ...f, bio: e.target.value }))
              }
              rows={3}
              className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60 text-body-base resize-none"
            />
          </Field>
          {profileMessage && profileMessage !== "Saved" && (
            <p className="text-body-sm text-error">{profileMessage}</p>
          )}
        </div>
      </div>

      {/* ── Security ─────────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg">
        <h3 className="text-headline-md font-headline-md flex items-center gap-sm mb-lg">
          <Icon name="shield" className="text-primary" />
          Security
        </h3>
        <div className="flex justify-between items-center py-sm border-b border-outline-variant/10 mb-md">
          <div>
            <p className="text-body-base font-bold">2FA Status</p>
            <p className="text-body-sm text-on-surface-variant">
              {data.profile.lastSignin
                ? `Last sign-in: ${new Date(data.profile.lastSignin).toLocaleString()}`
                : "No previous sign-in"}
            </p>
          </div>
          <span className="px-sm py-xs rounded-full bg-primary/20 text-primary text-label-caps font-bold">
            {data.profile.twofaEnabled ? "ACTIVE" : "OFF"}
          </span>
        </div>

        {!showPwForm ? (
          <div className="flex gap-sm">
            <button
              onClick={() => setShowPwForm(true)}
              className="flex-1 py-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-colors text-body-sm"
            >
              Update Password
            </button>
            <button className="flex-1 py-sm rounded-lg border border-outline-variant/30 hover:bg-error/10 hover:border-error/30 hover:text-error transition-all text-body-sm">
              Revoke Sessions
            </button>
          </div>
        ) : (
          <form onSubmit={changePassword} className="space-y-md">
            <Field label="Current password">
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm((f) => ({ ...f, currentPassword: e.target.value }))
                }
                className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60"
              />
            </Field>
            <Field label="New password (min 6 chars)">
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm((f) => ({ ...f, newPassword: e.target.value }))
                }
                className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60"
              />
            </Field>
            {pwMessage && (
              <p className="text-body-sm text-on-surface-variant">{pwMessage}</p>
            )}
            <div className="flex gap-sm">
              <button
                type="submit"
                disabled={savingPw}
                className="flex-1 py-sm rounded-lg bg-primary text-on-primary font-bold disabled:opacity-60"
              >
                {savingPw ? "Updating..." : "Update Password"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPwForm(false);
                  setPwMessage(null);
                }}
                className="flex-1 py-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ── Organization ──────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg">
        <h3 className="text-headline-md font-headline-md flex items-center gap-sm mb-lg">
          <Icon name="business" className="text-primary" />
          Organization Settings
        </h3>
        <div className="space-y-md">
          <Field label="Workspace Name">
            <input
              type="text"
              value={profileForm.workspaceName || ""}
              onChange={(e) =>
                setProfileForm((f) => ({ ...f, workspaceName: e.target.value }))
              }
              className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60"
            />
          </Field>
          <Field label="Data Residency">
            <select
              value={profileForm.dataResidency || "us-east"}
              onChange={(e) =>
                setProfileForm((f) => ({ ...f, dataResidency: e.target.value }))
              }
              className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 focus:outline-none focus:border-primary/60"
            >
              {RESIDENCY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="space-y-xs">
            <div className="flex justify-between text-body-sm">
              <span className="text-label-caps text-on-surface-variant">
                Member Seats
              </span>
              <span className="font-data-mono">
                {data.memberSeats.used} / {data.memberSeats.total}
              </span>
            </div>
            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="h-full intelligence-gradient rounded-full transition-all duration-700"
                style={{ width: `${seatsPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── API Keys ────────────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg">
        <div className="flex items-center justify-between mb-lg">
          <h3 className="text-headline-md font-headline-md flex items-center gap-sm">
            <Icon name="key" className="text-primary" />
            API Integrations
          </h3>
          <div className="flex gap-xs">
            <button
              onClick={() => generateKey("sandbox")}
              className="px-md py-xs rounded-full border border-outline-variant/30 text-label-caps hover:bg-surface-bright/10 transition-colors"
            >
              + Sandbox
            </button>
            <button
              onClick={() => generateKey("production")}
              className="px-md py-xs rounded-full bg-primary/20 border border-primary/40 text-primary text-label-caps hover:bg-primary/30 transition-colors"
            >
              + New Key
            </button>
          </div>
        </div>

        {revealedKey && (
          <div className="mb-md p-md rounded-lg border border-primary/40 bg-primary/5">
            <p className="text-label-caps text-primary mb-xs tracking-widest">
              ⚠ COPY NOW · WILL NOT BE SHOWN AGAIN
            </p>
            <div className="flex items-center gap-sm">
              <code className="flex-1 font-data-mono text-body-sm break-all">
                {revealedKey}
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(revealedKey);
                }}
                className="p-xs rounded-md hover:bg-primary/10 transition-colors"
                aria-label="Copy"
              >
                <Icon name="content_copy" className="text-primary" />
              </button>
              <button
                onClick={() => setRevealedKey(null)}
                className="p-xs rounded-md hover:bg-error/10 transition-colors"
                aria-label="Close"
              >
                <Icon name="close" className="text-on-surface-variant" />
              </button>
            </div>
          </div>
        )}

        {data.apiKeys.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant text-center py-md">
            No API keys yet. Generate one to start integrating.
          </p>
        ) : (
          <div className="space-y-sm">
            {data.apiKeys.map((k) => (
              <div
                key={k.id}
                className="flex items-center justify-between p-md rounded-lg border border-outline-variant/10 bg-surface-container-lowest/30"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-body-base font-bold truncate">{k.name}</p>
                  <p className="text-body-sm text-on-surface-variant font-data-mono">
                    {k.keyPrefix}...{k.keySuffix} ·{" "}
                    <span className="capitalize">{k.environment}</span>
                  </p>
                </div>
                <button
                  onClick={() => revokeKey(k.id)}
                  className="p-xs rounded-md hover:bg-error/10 hover:text-error transition-all"
                  aria-label="Revoke"
                >
                  <Icon name="delete_outline" />
                </button>
              </div>
            ))}
          </div>
        )}

        <pre className="mt-md p-md rounded-lg bg-surface-container-lowest border border-outline-variant/20 text-body-sm font-data-mono text-on-surface-variant overflow-x-auto">
{`// SDK Preview (Node.js)
const flow = require('@insightflow/sdk');
const client = new flow.Client({
  apiKey: process.env.IF_API_KEY,
  environment: 'production'
});

async function getInsights() {
  const result = await client.analyze({
    stream: 'main_pipeline'
  });
  console.log(result.data);
}`}
        </pre>
      </div>

      {/* ── Theme ──────────────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg">
        <h3 className="text-headline-md font-headline-md flex items-center gap-sm mb-lg">
          <Icon name="palette" className="text-primary" />
          Theme Customization
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {THEMES.map((t) => {
            const active = profileForm.theme === t.value;
            return (
              <button
                key={t.value}
                onClick={() => {
                  setProfileForm((f) => ({ ...f, theme: t.value }));
                }}
                className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                  active
                    ? "border-primary shadow-[0_0_20px_rgba(137,206,255,0.3)]"
                    : "border-outline-variant/20 hover:border-outline-variant/50"
                }`}
              >
                <div
                  className={`h-32 ${t.bg} flex items-center justify-center`}
                >
                  <span
                    className={`font-bold text-headline-md ${t.text}`}
                  >
                    {t.label}
                  </span>
                </div>
                <div className="px-md py-sm flex items-center justify-between">
                  <span className="text-body-sm">{t.label}</span>
                  {active && (
                    <Icon name="check_circle" filled className="text-primary" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-md space-y-md">
          <ToggleRow
            label="Motion & Animations"
            description="Smooth UI transitions and AI pulses"
            checked={!!profileForm.motionAnim}
            onChange={(v) =>
              setProfileForm((f) => ({ ...f, motionAnim: v }))
            }
          />
          <ToggleRow
            label="High Density Data"
            description="Maximize information on screen"
            checked={!!profileForm.highDensity}
            onChange={(v) =>
              setProfileForm((f) => ({ ...f, highDensity: v }))
            }
          />
        </div>
      </div>
    </section>
  );
}

// ─── helpers ────────────────────────────────────────────────────
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-xs">
      <label className="text-label-caps text-on-surface-variant tracking-widest block">
        {label}
      </label>
      {children}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex justify-between items-center py-sm">
      <div>
        <p className="text-body-base font-bold">{label}</p>
        <p className="text-body-sm text-on-surface-variant">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          checked ? "intelligence-gradient" : "bg-surface-container-highest"
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
