"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Atmospheric glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/15 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/15 blur-[150px] pointer-events-none" />
      <div className="absolute inset-0 grid-bg opacity-50 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-lg">
        <Link href="/" className="flex items-center gap-md">
          <div className="w-9 h-9 rounded-lg intelligence-gradient flex items-center justify-center">
            <Icon name="psychology" filled className="text-on-primary" />
          </div>
          <h1 className="text-headline-md font-bold tracking-tight text-primary">
            InsightFlow AI
          </h1>
        </Link>
      </header>

      {/* Centered content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-lg py-md">
        <div className="w-full max-w-md">
          {/* Tagline above card */}
          <p className="text-center text-on-surface-variant mb-lg max-w-sm mx-auto">
            Transform raw metrics into actionable intelligence with our
            high-density AI processing engine.
          </p>

          {/* Decorative banner image */}
          <div className="relative aspect-[16/8] mb-lg rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-container-lowest">
            <div className="absolute inset-0 grid-bg" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/30" />
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
              {Array.from({ length: 18 }).map((_, i) => (
                <path
                  key={i}
                  d={`M${-50 + i * 30} 200 Q${100 + i * 20} ${50 + i * 5}, 450 ${-30 + i * 5}`}
                  stroke={i % 2 === 0 ? "#89ceff" : "#ddb7ff"}
                  strokeWidth="1"
                  fill="none"
                  opacity={0.3 + i * 0.03}
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <circle
                  key={i}
                  cx={50 + i * 60}
                  cy={150 - i * 12}
                  r={2}
                  fill="#89ceff"
                  opacity={0.6}
                />
              ))}
            </svg>
          </div>

          {/* Auth card */}
          <div className="glass rounded-xl p-lg space-y-lg">
            <div className="text-center space-y-xs">
              <h2 className="text-headline-lg font-headline-lg">Welcome Back</h2>
              <p className="text-body-sm text-on-surface-variant">
                Sign in to your enterprise dashboard.
              </p>
            </div>

            {/* Social */}
            <div className="grid grid-cols-2 gap-md">
              <button
                type="button"
                disabled
                className="flex items-center justify-center gap-sm py-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-all opacity-60 cursor-not-allowed"
              >
                <span className="w-5 h-5 rounded-full bg-on-surface" />
                <span className="text-body-sm">Google</span>
              </button>
              <button
                type="button"
                disabled
                className="flex items-center justify-center gap-sm py-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-all opacity-60 cursor-not-allowed"
              >
                <Icon name="terminal" className="text-base" />
                <span className="text-body-sm">Github</span>
              </button>
            </div>

            <div className="relative flex items-center gap-sm">
              <div className="flex-1 h-px bg-outline-variant/20" />
              <span className="text-label-caps text-on-surface-variant">
                OR EMAIL
              </span>
              <div className="flex-1 h-px bg-outline-variant/20" />
            </div>

            {/* Form */}
            <form onSubmit={submit} className="space-y-md">
              <div className="space-y-xs">
                <label className="text-body-sm font-bold">Workspace Email</label>
                <div className="flex items-center gap-sm px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 flux-border">
                  <Icon name="mail" className="text-on-surface-variant text-base" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-body-base placeholder:text-on-surface-variant/50"
                  />
                </div>
              </div>

              <div className="space-y-xs">
                <div className="flex items-center justify-between">
                  <label className="text-body-sm font-bold">Access Key</label>
                  <a
                    href="#"
                    className="text-body-sm text-primary hover:underline"
                  >
                    Forgot?
                  </a>
                </div>
                <div className="flex items-center gap-sm px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 flux-border">
                  <Icon name="lock" className="text-on-surface-variant text-base" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-body-base placeholder:text-on-surface-variant/50"
                  />
                </div>
              </div>

              <label className="flex items-center gap-sm text-body-sm text-on-surface-variant cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant accent-primary"
                />
                Remember this terminal session
              </label>

              {error && (
                <div className="text-body-sm text-error bg-error-container/30 border border-error/30 rounded-lg px-md py-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-md rounded-lg bg-primary text-on-primary font-bold shadow-[0_0_20px_rgba(137,206,255,0.4)] hover:scale-[1.01] transition-transform disabled:opacity-60 disabled:hover:scale-100 active:scale-95"
              >
                {loading ? "Authenticating..." : "Initialize Access"}
              </button>

              <p className="text-center text-body-sm text-on-surface-variant">
                New operative?{" "}
                <Link
                  href="/signup"
                  className="text-primary font-bold hover:underline"
                >
                  Request Account
                </Link>
              </p>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-md border-t border-outline-variant/10 text-center">
        <p className="text-label-caps text-on-surface-variant">
          © 2024 InsightFlow AI · All rights reserved
        </p>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
