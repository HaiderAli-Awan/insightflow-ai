"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Signup failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/15 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/15 blur-[150px] pointer-events-none" />
      <div className="absolute inset-0 grid-bg opacity-50 pointer-events-none" />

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

      <main className="relative z-10 flex-1 flex items-center justify-center px-lg py-md">
        <div className="w-full max-w-md">
          <div className="glass rounded-xl p-lg space-y-lg">
            <div className="text-center space-y-xs">
              <div className="inline-flex items-center gap-sm px-md py-xs rounded-full bg-primary/10 border border-primary/20 mb-sm">
                <span className="w-2 h-2 rounded-full intelligence-gradient animate-pulse" />
                <span className="text-label-caps text-primary uppercase">
                  REQUEST ACCESS
                </span>
              </div>
              <h2 className="text-headline-lg font-headline-lg">
                Initialize Workspace
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                90 seconds. No credit card. Real data, real fast.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-md">
              <div className="space-y-xs">
                <label className="text-body-sm font-bold">Full Name</label>
                <div className="flex items-center gap-sm px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 flux-border">
                  <Icon name="person" className="text-on-surface-variant text-base" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Alexander Sterling"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-body-base placeholder:text-on-surface-variant/50"
                  />
                </div>
              </div>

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
                <label className="text-body-sm font-bold">Access Key</label>
                <div className="flex items-center gap-sm px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 flux-border">
                  <Icon name="lock" className="text-on-surface-variant text-base" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-body-base placeholder:text-on-surface-variant/50"
                  />
                </div>
              </div>

              {error && (
                <div className="text-body-sm text-error bg-error-container/30 border border-error/30 rounded-lg px-md py-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-md rounded-lg bg-primary text-on-primary font-bold shadow-[0_0_20px_rgba(137,206,255,0.4)] hover:scale-[1.01] transition-transform disabled:opacity-60"
              >
                {loading ? "Provisioning..." : "Create Workspace"}
              </button>

              <p className="text-center text-body-sm text-on-surface-variant">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-primary font-bold hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-md border-t border-outline-variant/10 text-center">
        <p className="text-label-caps text-on-surface-variant">
          © 2024 InsightFlow AI · All rights reserved
        </p>
      </footer>
    </div>
  );
}
