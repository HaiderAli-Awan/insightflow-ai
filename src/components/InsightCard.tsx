import Icon from "./Icon";

const KIND_STYLES: Record<
  string,
  { iconName: string; accent: string; tone: string; bg: string }
> = {
  campaign: {
    iconName: "campaign",
    accent: "text-primary",
    tone: "text-primary",
    bg: "intelligence-soft",
  },
  churn: {
    iconName: "warning",
    accent: "text-secondary",
    tone: "text-secondary",
    bg: "neo-glass border border-outline-variant/20",
  },
  performance: {
    iconName: "bolt",
    accent: "text-tertiary",
    tone: "text-tertiary",
    bg: "neo-glass border border-outline-variant/20",
  },
  anomaly: {
    iconName: "monitoring",
    accent: "text-error",
    tone: "text-error",
    bg: "neo-glass border border-outline-variant/20",
  },
  efficiency: {
    iconName: "trending_up",
    accent: "text-tertiary",
    tone: "text-tertiary",
    bg: "neo-glass border border-outline-variant/20",
  },
};

export interface InsightCardProps {
  kind: string;
  title: string;
  body: string;
  ctaLabel: string;
}

export default function InsightCard({
  kind,
  title,
  body,
  ctaLabel,
}: InsightCardProps) {
  const style = KIND_STYLES[kind] || KIND_STYLES.campaign;

  return (
    <div
      className={`${style.bg} p-lg rounded-xl flex flex-col gap-md min-h-[180px]`}
    >
      <div className="flex items-center gap-sm">
        <Icon name={style.iconName} className={style.accent} />
        <span className={`text-label-caps tracking-widest ${style.accent}`}>
          {title.toUpperCase()}
        </span>
      </div>
      <p className="text-body-base text-on-surface flex-1">{body}</p>
      <button
        className={`text-body-sm font-medium ${style.tone} flex items-center gap-xs hover:gap-sm transition-all`}
      >
        {ctaLabel} <Icon name="arrow_forward" className="text-sm" />
      </button>
    </div>
  );
}
