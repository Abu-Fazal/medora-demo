import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Pencil, ShieldCheck } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { Button, Drawer } from '../../../shared/ui';

function PriceTrendTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-forest-pine text-on-forest-pine border border-primary/50 rounded-lg px-3 py-2 shadow-popover font-label text-[11px] tabular-nums">
      <div className="text-primary-tint font-semibold mb-1">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-3">
          <span>{entry.name}:</span>
          <strong>₹{Number(entry.value).toFixed(2)}</strong>
        </div>
      ))}
    </div>
  );
}

export default function PriceHistoryDrawer({
  item,
  history = [],
  onClose,
  onEditPrice
}) {
  const chartData = useMemo(() => {
    if (!item) return [];
    const chronological = [...history].reverse();
    if (chronological.length === 0) {
      return [
        {
          label: 'Initial',
          selling: Number(item.consumerSellingPrice || 0),
          mrp: Number(item.mrp || 0)
        },
        {
          label: formatDateDDMMMYYYY(item.lastUpdatedAt),
          selling: Number(item.consumerSellingPrice || 0),
          mrp: Number(item.mrp || 0)
        }
      ];
    }

    const points = [
      {
        label: 'Baseline',
        selling: Number(chronological[0].oldSelling || 0),
        mrp: Number(chronological[0].oldMrp || 0)
      }
    ];
    for (const h of chronological) {
      points.push({
        label: formatDateDDMMMYYYY(h.changedAt),
        selling: Number(h.newSelling || 0),
        mrp: Number(h.newMrp || 0)
      });
    }
    return points;
  }, [item, history]);

  const firstVal = chartData[0]?.selling ?? item?.consumerSellingPrice ?? 0;
  const latestVal = chartData[chartData.length - 1]?.selling ?? item?.consumerSellingPrice ?? 0;

  return (
    <Drawer
      open={Boolean(item)}
      onClose={onClose}
      subtitle="Immutable Price History & Diff Audit"
      title={item?.medicineName || 'Price History'}
      width={540}
      footer={
        item && (
          <>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="accent"
              onClick={() => {
                onClose();
                onEditPrice(item);
              }}
            >
              <Pencil size={14} aria-hidden="true" />
              <span>Edit Current Price</span>
            </Button>
          </>
        )
      }
    >
      {item && (
        <div className="flex flex-col gap-5">
          {/* Current Snapshot Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-stone-surface border border-border-architectural rounded-lg p-3.5 tabular-nums">
            <div>
              <span className="font-label text-[11px] text-muted-slate block">MRP</span>
              <strong className="font-display text-label-lg text-ink-charcoal">
                ₹{Number(item.mrp || 0).toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="font-label text-[11px] text-muted-slate block">Selling</span>
              <strong className="font-display text-label-lg text-primary">
                ₹{Number(item.consumerSellingPrice || 0).toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="font-label text-[11px] text-muted-slate block">PTR</span>
              <strong className="font-display text-label-lg text-ink-charcoal">
                ₹{Number(item.ptr || 0).toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="font-label text-[11px] text-muted-slate block">PTC</span>
              <strong className="font-display text-label-lg text-ink-charcoal">
                ₹{Number(item.ptc || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          {/* Mini Recharts Line Chart */}
          <div className="bg-page-canvas border border-border-architectural rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                  Selling Price Trend (₹)
                </span>
                <span className="font-body text-[11px] text-muted-slate">
                  Emerald: Consumer Selling · Cerulean dashed: MRP
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums">
                ₹{Number(firstVal).toFixed(0)} → ₹{Number(latestVal).toFixed(0)}
              </span>
            </div>

            <div className="w-full h-[170px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#E4E2DC" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={{ stroke: '#E4E2DC' }}
                    tickLine={false}
                    tick={{ fill: '#52605C', fontSize: 10, fontFamily: 'Geist, sans-serif' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#52605C', fontSize: 10, fontFamily: 'Geist, sans-serif' }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip content={<PriceTrendTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="mrp"
                    name="MRP"
                    stroke="#0284C7"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="selling"
                    name="Selling"
                    stroke="#0F766E"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#0F766E', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                    activeDot={{ r: 5, fill: '#C93D22', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Immutable Diff Audit Table */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md font-semibold text-ink-charcoal inline-flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-primary" aria-hidden="true" />
                <span>Immutable Audit Ledger ({history.length})</span>
              </span>
              <span className="font-label text-[11px] text-muted-slate">Append-only snapshots</span>
            </div>

            {history.length === 0 ? (
              <div className="bg-stone-surface border border-border-architectural rounded-lg p-5 text-center">
                <p className="font-body text-body-sm text-muted-slate">
                  No price revisions recorded yet for {item.medicineName}. Edit the price to append
                  your first immutable audit diff.
                </p>
              </div>
            ) : (
              <div className="border border-border-architectural rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-stone-surface border-b border-border-architectural font-label text-[11px] text-muted-slate">
                        <th className="py-2 px-3 font-semibold">Old → New</th>
                        <th className="py-2 px-3 font-semibold">Changed By</th>
                        <th className="py-2 px-3 font-semibold">Date</th>
                        <th className="py-2 px-3 font-semibold">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-architectural font-body text-[12px] text-ink-charcoal tabular-nums">
                      {history.map((entry) => (
                        <tr key={entry.historyId} className="align-top">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="font-label font-semibold text-ink-charcoal block">
                              ₹{Number(entry.oldSelling).toFixed(0)} → ₹
                              {Number(entry.newSelling).toFixed(0)}
                            </span>
                            {entry.oldMrp !== entry.newMrp && (
                              <span className="text-[10px] text-muted-slate block">
                                MRP: ₹{entry.oldMrp} → ₹{entry.newMrp}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{entry.changedBy}</td>
                          <td className="py-2.5 px-3 text-muted-slate whitespace-nowrap">
                            {formatDateDDMMMYYYY(entry.changedAt)}
                          </td>
                          <td className="py-2.5 px-3 text-muted-slate leading-snug">
                            {entry.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
