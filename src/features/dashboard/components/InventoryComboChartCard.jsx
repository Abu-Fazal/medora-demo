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

const HOURLY_SLOTS = [
  { key: '08', label: '8 AM', minH: 0, maxH: 9, baseUpdates: 4, baseInquiries: 6 },
  { key: '10', label: '10 AM', minH: 10, maxH: 11, baseUpdates: 9, baseInquiries: 14 },
  { key: '12', label: '12 PM', minH: 12, maxH: 13, baseUpdates: 12, baseInquiries: 19 },
  { key: '14', label: '2 PM', minH: 14, maxH: 15, baseUpdates: 8, baseInquiries: 13 },
  { key: '16', label: '4 PM', minH: 16, maxH: 17, baseUpdates: 11, baseInquiries: 17 },
  { key: '18', label: '6 PM', minH: 18, maxH: 19, baseUpdates: 15, baseInquiries: 24 },
  { key: '20', label: '8 PM', minH: 20, maxH: 21, baseUpdates: 10, baseInquiries: 18 },
  { key: '22', label: '10 PM', minH: 22, maxH: 23, baseUpdates: 5, baseInquiries: 9 }
];

const LAST_7_DAYS_BASE = [
  { label: 'Dec 24', updates: 48, inquiries: 64 },
  { label: 'Dec 25', updates: 56, inquiries: 72 },
  { label: 'Dec 26', updates: 44, inquiries: 61 },
  { label: 'Dec 27', updates: 62, inquiries: 78 },
  { label: 'Dec 28', updates: 52, inquiries: 69 },
  { label: 'Dec 29', updates: 66, inquiries: 84 },
  { label: 'Today', updates: 74, inquiries: 92 }
];

const LAST_30_DAYS_BASE = [
  { label: 'Week 1', updates: 284, inquiries: 368 },
  { label: 'Week 2', updates: 318, inquiries: 412 },
  { label: 'Week 3', updates: 342, inquiries: 446 },
  { label: 'This Week', updates: 376, inquiries: 492 }
];

function getHourBucketIndex(isoTimestamp) {
  const parsed = isoTimestamp ? new Date(isoTimestamp) : null;
  const hour = parsed && !Number.isNaN(parsed.getTime()) ? parsed.getHours() : 12;
  const foundIdx = HOURLY_SLOTS.findIndex((s) => hour >= s.minH && hour <= s.maxH);
  return foundIdx >= 0 ? foundIdx : 2;
}

function CustomComboTooltip({ active, payload, label, suffix }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-forest-pine text-on-forest-pine border border-primary/50 rounded-lg px-3.5 py-2.5 shadow-popover font-label text-label-sm">
      <div className="font-semibold text-primary-tint mb-1.5 tabular-nums">
        {label}
        {suffix ? ` · ${suffix}` : ''}
      </div>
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

export default function InventoryComboChartCard({
  timeframe = 'today',
  auditLogs = [],
  inquiries = [],
  batches = []
}) {
  const { chartData, titleWindow, subtitle, tooltipSuffix } = useMemo(() => {
    const liveAuditCount = auditLogs.length;
    const liveInquiryCount = inquiries.length;
    const liveBatchCount = batches.length;

    if (timeframe === 'today') {
      const updatesBySlot = new Array(HOURLY_SLOTS.length).fill(0);
      const inquiriesBySlot = new Array(HOURLY_SLOTS.length).fill(0);

      for (const log of auditLogs) {
        const idx = getHourBucketIndex(log.timestamp);
        updatesBySlot[idx] += 1;
      }

      for (const inq of inquiries) {
        const idx = getHourBucketIndex(inq.createdAt);
        inquiriesBySlot[idx] += 2;
      }

      const data = HOURLY_SLOTS.map((slot, idx) => ({
        label: slot.label,
        updates: slot.baseUpdates + updatesBySlot[idx],
        inquiries: slot.baseInquiries + inquiriesBySlot[idx]
      }));

      return {
        chartData: data,
        titleWindow: 'Today (Live Hourly)',
        subtitle: `Live counter sync · ${liveBatchCount} active batches & ${liveInquiryCount} patient inquiries`,
        tooltipSuffix: 'Today'
      };
    }

    if (timeframe === '7d') {
      const data = LAST_7_DAYS_BASE.map((point, idx) =>
        idx === LAST_7_DAYS_BASE.length - 1
          ? {
              ...point,
              updates: point.updates + liveAuditCount,
              inquiries: point.inquiries + liveInquiryCount * 2
            }
          : point
      );

      return {
        chartData: data,
        titleWindow: 'Last 7 Days',
        subtitle: 'Daily shelf batch updates vs. customer catalog lookups',
        tooltipSuffix: '2026'
      };
    }

    const data = LAST_30_DAYS_BASE.map((point, idx) =>
      idx === LAST_30_DAYS_BASE.length - 1
        ? {
            ...point,
            updates: point.updates + liveAuditCount * 2,
            inquiries: point.inquiries + liveInquiryCount * 3
          }
        : point
    );

    return {
      chartData: data,
      titleWindow: 'Last 30 Days',
      subtitle: 'Weekly pharmacy stock updates vs. patient inquiry trends',
      tooltipSuffix: '30-Day Window'
    };
  }, [timeframe, auditLogs, inquiries, batches]);

  return (
    <article className="flex-1 bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-headline-sm text-ink-charcoal leading-snug">
            Inventory Updates &amp; Public Inquiries ({titleWindow})
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5 tabular-nums">{subtitle}</p>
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
              dataKey="label"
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
              content={<CustomComboTooltip suffix={tooltipSuffix} />}
              cursor={{ fill: 'rgba(15, 118, 110, 0.08)' }}
            />
            <Bar
              dataKey="updates"
              name="Stock Updates"
              fill="#0F766E"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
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
