"use client";

import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

interface Segment {
  label: string;
  value: number;
  color: string;
}

interface SegmentData {
  premium: number;
  segments: Segment[];
}

export default function SegmentDonut() {
  const [data, setData] = useState<SegmentData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/segments")
      .then((r) => r.json())
      .then(setData);
  }, []);

  return (
    <div className="neo-glass p-lg rounded-xl border border-outline-variant/20 flex flex-col h-full">
      <h4 className="text-headline-md font-headline-md text-on-surface mb-lg">
        Customer Segments
      </h4>

      <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
        {data && (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.segments}
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={92}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                paddingAngle={2}
                dataKey="value"
              >
                {data.segments.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        )}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-headline-md font-data-mono text-on-surface">
              {data?.premium ?? 0}%
            </p>
            <p className="text-label-caps text-on-surface-variant tracking-widest">
              PREMIUM
            </p>
          </div>
        </div>
      </div>

      <div className="mt-lg space-y-md">
        {data?.segments.map((s) => (
          <div key={s.label} className="flex justify-between items-center">
            <div className="flex items-center gap-sm">
              <span
                className="w-3 h-3 rounded-full"
                style={{ background: s.color }}
              />
              <span className="text-body-sm text-on-surface-variant">
                {s.label}
              </span>
            </div>
            <span className="text-body-sm font-data-mono text-on-surface">
              {s.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
