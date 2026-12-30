import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const BASE_14_DAY_SERIES = [
  { date: 'Dec 17', updates: 142, inquiries: 184 },
  { date: 'Dec 18', updates: 186, inquiries: 224 },
  { date: 'Dec 19', updates: 124, inquiries: 205 },
  { date: 'Dec 20', updates: 218, inquiries: 272 },
  { date: 'Dec 21', updates: 198, inquiries: 254 },
  { date: 'Dec 22', updates: 248, inquiries: 306 },
  { date: 'Dec 23', updates: 168, inquiries: 238 },
  { date: 'Dec 24', updates: 228, inquiries: 292 },
  { date: 'Dec 25', updates: 262, inquiries: 325 },
  { date: 'Dec 26', updates: 210, inquiries: 282 },
  { date: 'Dec 27', updates: 286, inquiries: 344 },
  { date: 'Dec 28', updates: 236, inquiries: 310 },
  { date: 'Dec 29', updates: 276, inquiries: 356 },
  { date: 'Dec 30', updates: 308, inquiries: 378 }
];

function CustomComboTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-forest-pine text-on-forest-pine border border-primary/50 rounded-lg px-3.5 py-2.5 shadow-popover font-label text-label-sm">
      <div className="font-semibold text-primary-tint mb-1.5 tabular-nums">{label}, 2026</div>
      <div className="flex flex-col gap-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              <span>{entry.name}</span>
            </span>
            <strong className="font-semibold text-on-forest-pine">{entry.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function InventoryComboChartCard({ timeframe, liveAuditCount = 0, liveInquiryCount = 0 }) {
  const chartData = useMemo(() => {
    const withLiveBoost = BASE_14_DAY_SERIES.map((point, idx) => {
      if (idx !== BASE_14_DAY_SERIES.length - 1) return point;
      return {
        ...point,
        updates: point.updates + liveAuditCount * 3,
        inquiries: point.inquiries + liveInquiryCount * 5
      };
    });

    if (timeframe === '7d') {
      return withLiveBoost.slice(-7);
    }

    if (timeframe === '30d') {
      return withLiveBoost.map((point) => ({
        ...point,
        updates: Math.round(point.updates * 1.12),
        inquiries: Math.round(point.inquiries * 1.08)
      }));
    }

    return withLiveBoost;
  }, [timeframe, liveAuditCount, liveInquiryCount]);

  const titleWindow =
    timeframe === '7d' ? 'Last 7 Days' : timeframe === '30d' ? '30-Day Rolling Sample' : 'Last 14 Days';

  return (
    <article className="flex-1 bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-headline-sm text-ink-charcoal leading-snug">
            Inventory Updates &amp; Public Search Inquiries ({titleWindow})
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Daily shelf batch updates vs. customer catalog lookups
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-label text-label-sm text-ink-charcoal shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-primary inline-block shrink-0" aria-hidden="true" />
            <span>Stock Updates</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-cerulean-blue inline-block shrink-0" aria-hidden="true" />
            <span>Public Inquiries</span>
          </span>
        </div>
      </div>

      {/* Responsive Recharts Combo Chart */}
      <div className="w-full h-[240px] sm:h-[260px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          >
            <CartesianGrid stroke="#E4E2DC" strokeDasharray="0" vertical={false} />
            <XAxis
              dataKey="date"
              axisLine={{ stroke: '#E4E2DC' }}
              tickLine={false}
              tick={{ fill: '#52605C', fontSize: 11, fontFamily: 'Geist, sans-serif' }}
              interval="preserveStartEnd"
              minTickGap={18}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#52605C', fontSize: 11, fontFamily: 'Geist, sans-serif' }}
              domain={[0, 'auto']}
            />
            <Tooltip
              content={<CustomComboTooltip />}
              cursor={{ fill: 'rgba(15, 118, 110, 0.08)' }}
            />
            <Bar
              dataKey="updates"
              name="Stock Updates"
              fill="#0F766E"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
            <Line
              type="monotone"
              dataKey="inquiries"
              name="Public Inquiries"
              stroke="#0284C7"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#0284C7', stroke: '#FFFFFF', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#0284C7', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
