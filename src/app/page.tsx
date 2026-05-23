import Link from "next/link";
import Icon from "@/components/Icon";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── Top app bar ───────────────────────────── */}
      <header className="fixed top-0 z-40 w-full bg-surface-dim/40 backdrop-blur-md border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-lg py-md">
          <div className="flex items-center gap-md">
            <div className="w-9 h-9 rounded-lg intelligence-gradient flex items-center justify-center">
              <Icon name="psychology" filled className="text-on-primary" />
            </div>
            <h1 className="text-headline-md font-bold tracking-tight text-primary">
              InsightFlow AI
            </h1>
          </div>
          <nav className="hidden md:flex gap-xl">
            {["Dashboard", "Analytics", "Enterprise", "Pricing"].map((item) => (
              <a
                key={item}
                className="text-on-surface-variant hover:text-primary transition-colors text-label-caps font-label-caps uppercase tracking-widest"
                href="#"
              >
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-sm">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-md py-xs rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-all font-label-caps text-label-caps"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-md py-xs rounded-full bg-primary text-on-primary font-label-caps text-label-caps hover:scale-105 transition-transform shadow-[0_0_20px_rgba(137,206,255,0.3)]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="relative pt-xl">
        {/* ── Hero ─────────────────────────────────── */}
        <section className="relative min-h-screen flex flex-col items-center justify-center px-lg pt-xl text-center grid-bg">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(137,206,255,0.10),transparent_70%)] pointer-events-none" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 blur-[140px] rounded-full pointer-events-none" />
          <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-secondary/10 blur-[140px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-4xl mx-auto space-y-lg pt-xl stagger">
            <div className="inline-flex items-center gap-sm px-md py-xs rounded-full bg-primary/10 border border-primary/20">
              <span className="w-2 h-2 rounded-full intelligence-gradient animate-pulse" />
              <span className="text-label-caps text-primary tracking-widest uppercase">
                Next-Gen Business Intelligence
              </span>
            </div>
            <h2 className="text-5xl md:text-display-xl font-display-xl text-gradient leading-tight">
              AI-Powered Business Intelligence Platform
            </h2>
            <p className="text-body-base text-on-surface-variant max-w-2xl mx-auto">
              Transform your raw data into predictive assets. Leverage advanced
              neural forecasting to anticipate market shifts and optimize
              enterprise performance in real-time.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-md pt-md">
              <Link
                href="/signup"
                className="w-full sm:w-auto px-xl py-md rounded-full bg-primary text-on-primary font-bold shadow-[0_0_30px_rgba(137,206,255,0.4)] hover:scale-105 transition-all"
              >
                Start Free Trial
              </Link>
              <button className="w-full sm:w-auto px-xl py-md rounded-full bg-surface-container-high text-on-surface border border-outline-variant/30 hover:bg-surface-bright/20 transition-all flex items-center justify-center gap-sm">
                <Icon name="play_circle" />
                Watch Demo
              </button>
            </div>
          </div>

          {/* Hero dashboard mockup */}
          <div className="relative mt-xl w-full max-w-6xl mx-auto z-10">
            <div className="glass rounded-xl p-sm shadow-2xl relative overflow-hidden">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/15 blur-[100px]" />
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/15 blur-[100px]" />
              <div className="rounded-lg border border-outline-variant/30 bg-surface-container-lowest aspect-[16/9] relative overflow-hidden">
                {/* Faux dashboard preview */}
                <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 gap-sm p-md">
                  <div className="col-span-3 row-span-1 neo-glass rounded-md flex items-center justify-center text-label-caps text-on-surface-variant">
                    REVENUE
                  </div>
                  <div className="col-span-3 row-span-1 neo-glass rounded-md flex items-center justify-center text-label-caps text-on-surface-variant">
                    GROWTH
                  </div>
                  <div className="col-span-3 row-span-1 neo-glass rounded-md flex items-center justify-center text-label-caps text-on-surface-variant">
                    USERS
                  </div>
                  <div className="col-span-3 row-span-1 neo-glass rounded-md flex items-center justify-center text-label-caps text-on-surface-variant">
                    AI EFF.
                  </div>
                  <div className="col-span-8 row-span-4 neo-glass rounded-md p-md flex items-end gap-sm">
                    {[40, 65, 50, 85, 60, 45, 75, 55, 80].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-sm bg-primary/40 border-t border-primary/80"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="col-span-4 row-span-4 neo-glass rounded-md flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-[10px] border-primary/30 border-t-primary border-r-secondary rotate-45" />
                  </div>
                  <div className="col-span-12 row-span-1 intelligence-soft rounded-md flex items-center px-md text-label-caps text-primary">
                    ⚡ AI INSIGHT — APAC growth surge detected
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Trusted by ─────────────────────────────── */}
        <section className="py-xl border-y border-outline-variant/10 bg-surface-container-lowest/50">
          <div className="container mx-auto px-lg">
            <p className="text-label-caps text-center text-on-surface-variant mb-lg tracking-widest">
              TRUSTED BY INDUSTRY TITANS
            </p>
            <div className="flex flex-wrap justify-center items-center gap-xl opacity-50 hover:opacity-90 transition-opacity">
              {[
                ["rocket_launch", "AETHERA"],
                ["bolt", "VORTEX"],
                ["diamond", "LUMINA"],
                ["hub", "NEXUS"],
                ["radio_button_checked", "CIRCUIT"],
                ["polyline", "MERIDIAN"],
              ].map(([icon, name]) => (
                <div key={name} className="flex items-center gap-sm">
                  <Icon name={icon} className="text-2xl" />
                  <span className="font-bold font-label-caps tracking-widest">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features bento ────────────────────────── */}
        <section className="py-xl container mx-auto px-lg">
          <div className="text-center mb-xl space-y-sm">
            <h3 className="text-headline-lg font-headline-lg">
              Omniscient Capabilities
            </h3>
            <p className="text-body-base text-on-surface-variant max-w-xl mx-auto">
              Precision-engineered tools designed for the modern enterprise
              architect.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-md">
            <FeatureCard
              span="md:col-span-8"
              icon="query_stats"
              accent="primary"
              title="Real-time Analytics"
              body="Monitor every heartbeat of your business with sub-second latency. Our stream-processing engine handles millions of events per second with effortless grace."
              showChart
            />
            <FeatureCard
              span="md:col-span-4"
              icon="psychology"
              accent="secondary"
              title="AI Insights"
              body="Automated narrative summaries that explain the 'why' behind the 'what'. Receive daily briefings generated by fine-tuned LLMs."
            />
            <FeatureCard
              span="md:col-span-4"
              icon="online_prediction"
              accent="tertiary"
              title="Forecasting"
              body="Proprietary neural networks predict revenue, churn, and inventory needs with 99.4% accuracy across all time horizons."
            />
            <div className="md:col-span-8 glass rounded-xl glow-hover p-lg flex flex-col md:flex-row gap-lg">
              <div className="flex-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-md border border-primary/20">
                  <Icon name="campaign" className="text-primary" />
                </div>
                <h4 className="text-headline-md font-headline-md mb-sm">
                  Marketing Analytics
                </h4>
                <p className="text-on-surface-variant">
                  Attribution modeling at the atomic level. Understand exactly
                  which touchpoints drive conversion and lifetime value.
                </p>
              </div>
              <div className="flex-1 glass rounded-lg p-md">
                <div className="flex justify-between items-center mb-md">
                  <span className="text-label-caps text-on-surface-variant">
                    CAMPAIGN ROI
                  </span>
                  <span className="text-primary font-bold">+24.8%</span>
                </div>
                <div className="space-y-sm">
                  {[80, 65, 45, 30].map((w, i) => (
                    <div
                      key={i}
                      className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden"
                    >
                      <div
                        className="h-full intelligence-gradient rounded-full"
                        style={{ width: `${w}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Scalability metric strip ──────────────── */}
        <section className="py-xl bg-surface-container-lowest/30 border-y border-outline-variant/10">
          <div className="container mx-auto px-lg grid grid-cols-2 md:grid-cols-4 gap-lg text-center">
            {[
              ["99.9%", "UPTIME SLA"],
              ["<50ms", "P99 LATENCY"],
              ["10B+", "EVENTS/DAY"],
              ["247", "NEURAL NODES"],
            ].map(([num, label]) => (
              <div key={label} className="space-y-sm">
                <p className="text-3xl md:text-display-xl font-data-mono text-gradient">
                  {num}
                </p>
                <p className="text-label-caps text-on-surface-variant tracking-widest">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Pricing ────────────────────────────── */}
        <section className="py-xl container mx-auto px-lg">
          <div className="text-center mb-xl space-y-sm">
            <h3 className="text-headline-lg font-headline-lg">Built for Scale</h3>
            <p className="text-on-surface-variant max-w-xl mx-auto">
              Three tiers. One promise: enterprise-grade synthetic intelligence,
              priced for ambition.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg max-w-5xl mx-auto">
            <PricingCard
              tier="STARTER"
              price="$80"
              features={[
                "5 user seats",
                "Real-time analytics",
                "Daily AI briefings",
                "10M events / month",
              ]}
            />
            <PricingCard
              tier="GROWTH"
              price="$149"
              features={[
                "25 user seats",
                "Predictive forecasting",
                "Custom AI insights",
                "100M events / month",
                "Priority support",
              ]}
              highlight
            />
            <PricingCard
              tier="ENTERPRISE"
              price="Custom"
              features={[
                "Unlimited seats",
                "On-prem deployment",
                "Dedicated neural cluster",
                "SOC 2 + HIPAA",
                "24/7 white-glove",
              ]}
            />
          </div>
        </section>

        {/* ── Final CTA ─────────────────────────── */}
        <section className="py-xl container mx-auto px-lg">
          <div className="glass rounded-xl p-xl text-center max-w-4xl mx-auto relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/15 blur-[120px]" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-secondary/15 blur-[120px]" />
            <div className="relative z-10 space-y-md">
              <h3 className="text-headline-lg font-headline-lg text-gradient">
                Ready to wire your data flow?
              </h3>
              <p className="text-on-surface-variant max-w-lg mx-auto">
                Spin up your first dashboard in 90 seconds. No credit card.
                Cancel any time.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-md pt-sm">
                <Link
                  href="/signup"
                  className="px-xl py-md rounded-full bg-primary text-on-primary font-bold shadow-[0_0_20px_rgba(137,206,255,0.4)] hover:scale-105 transition-transform"
                >
                  Initialize Workspace
                </Link>
                <Link
                  href="/login"
                  className="px-xl py-md rounded-full border border-outline-variant/30 hover:bg-surface-bright/20 transition-colors"
                >
                  Sign In Instead
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ──────────────────────────── */}
        <footer className="py-lg border-t border-outline-variant/10">
          <div className="container mx-auto px-lg flex flex-col md:flex-row justify-between items-center gap-md">
            <div className="text-body-sm font-bold text-on-surface">
              InsightFlow AI
            </div>
            <div className="flex gap-lg">
              <a className="text-body-sm text-on-surface-variant hover:text-primary" href="#">
                Privacy Policy
              </a>
              <a className="text-body-sm text-on-surface-variant hover:text-primary" href="#">
                Terms of Service
              </a>
              <a className="text-body-sm text-on-surface-variant hover:text-primary" href="#">
                API Status
              </a>
            </div>
            <p className="text-label-caps text-on-surface-variant">
              © 2024 InsightFlow AI
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

// ─── inline subcomponents (single-file for landing) ───
function FeatureCard({
  span,
  icon,
  accent,
  title,
  body,
  showChart,
}: {
  span: string;
  icon: string;
  accent: "primary" | "secondary" | "tertiary";
  title: string;
  body: string;
  showChart?: boolean;
}) {
  const accentBg =
    accent === "primary"
      ? "bg-primary/10 border-primary/20"
      : accent === "secondary"
        ? "bg-secondary/10 border-secondary/20"
        : "bg-tertiary/10 border-tertiary/20";
  const accentText =
    accent === "primary"
      ? "text-primary"
      : accent === "secondary"
        ? "text-secondary"
        : "text-tertiary";

  return (
    <div className={`${span} glass rounded-xl glow-hover p-lg flex flex-col`}>
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-md border ${accentBg}`}
      >
        <Icon name={icon} className={accentText} />
      </div>
      <h4 className="text-headline-md font-headline-md mb-sm">{title}</h4>
      <p className="text-on-surface-variant">{body}</p>
      {showChart && (
        <div className="mt-md h-32 rounded-lg border border-outline-variant/20 bg-surface-container-lowest/40 relative overflow-hidden flex items-end gap-xs p-sm">
          {[30, 50, 40, 70, 55, 85, 65, 90, 75].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm bg-primary/40 border-t border-primary/80"
              style={{ height: `${h}%` }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent pointer-events-none" />
        </div>
      )}
    </div>
  );
}

function PricingCard({
  tier,
  price,
  features,
  highlight,
}: {
  tier: string;
  price: string;
  features: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative rounded-xl p-lg flex flex-col ${
        highlight
          ? "intelligence-soft shadow-[0_0_30px_rgba(137,206,255,0.2)]"
          : "glass glow-hover"
      }`}
    >
      {highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-md py-xs rounded-full intelligence-gradient text-on-primary text-label-caps font-bold">
          MOST POPULAR
        </div>
      )}
      <span className="text-label-caps text-on-surface-variant tracking-widest">
        {tier}
      </span>
      <p className="text-display-xl font-display-xl text-on-surface mt-sm">
        {price}
        {price !== "Custom" && (
          <span className="text-body-sm text-on-surface-variant ml-xs">
            /mo
          </span>
        )}
      </p>
      <ul className="space-y-sm mt-md mb-lg flex-1">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-center gap-sm text-body-sm text-on-surface-variant"
          >
            <Icon name="check_circle" className="text-primary text-base" />
            {f}
          </li>
        ))}
      </ul>
      <Link
        href="/signup"
        className={`w-full text-center py-sm rounded-full font-label-caps transition-all ${
          highlight
            ? "bg-primary text-on-primary hover:scale-105"
            : "border border-outline-variant/30 hover:bg-surface-bright/20"
        }`}
      >
        Get Started
      </Link>
    </div>
  );
}
