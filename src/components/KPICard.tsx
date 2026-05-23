import Icon from "./Icon";

interface KPICardProps {
  label: string;
  value: string;
  delta: number;
  icon: string;
  sparkline?: string;
  sparkColor?: string;
}

export default function KPICard({
  label,
  value,
  delta,
  icon,
  sparkline = "M0 35 Q 25 35, 35 15 T 70 25 T 100 5",
  sparkColor,
}: KPICardProps) {
  const isUp = delta >= 0;
  const deltaColor = isUp ? "text-primary" : "text-error";
  const lineColor = sparkColor ?? (isUp ? "#89ceff" : "#ffb4ab");

  return (
    <div className="neo-glass p-lg rounded-xl border border-outline-variant/20 glow-hover">
      <div className="flex justify-between items-start mb-sm">
        <span className="text-label-caps text-on-surface-variant tracking-widest">
          {label}
        </span>
        <Icon name={icon} filled className="text-primary text-xl" />
      </div>
      <div className="flex items-baseline gap-sm mb-md">
        <h3 className="text-headline-lg font-data-mono text-on-surface">
          {value}
        </h3>
        <span className={`${deltaColor} text-body-sm font-bold flex items-center`}>
          <Icon
            name={isUp ? "trending_up" : "trending_down"}
            className="text-sm"
          />
          {Math.abs(delta)}%
        </span>
      </div>
      <div className="h-12 w-full overflow-hidden opacity-60">
        <svg
          className="w-full h-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 40"
        >
          <path
            d={sparkline}
            fill="none"
            stroke={lineColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
