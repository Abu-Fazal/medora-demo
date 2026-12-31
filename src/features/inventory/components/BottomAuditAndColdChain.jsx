import { useState } from 'react';
import toast from 'react-hot-toast';
import { Snowflake, Thermometer } from 'lucide-react';
import { Button, Modal } from '../../../shared/ui';

function formatAuditTime(iso) {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function getActionPill(action) {
  const act = String(action || 'UPDATE').toUpperCase();
  if (act === 'CREATE' || act === 'IMPORT') {
    return { label: act === 'IMPORT' ? 'CSV Import' : 'Batch Logged', cls: 'bg-primary-tint text-on-primary-tint' };
  }
  if (act === 'DELETE') {
    return { label: 'Removed', cls: 'bg-terracotta-tint text-on-terracotta-tint' };
  }
  return { label: 'Stock Update', cls: 'bg-cerulean-tint text-on-cerulean-tint' };
}

export default function BottomAuditAndColdChain({
  auditLogs = [],
  branch,
  onLogFridgeTemp
}) {
  const [tempModalOpen, setTempModalOpen] = useState(false);
  const fridges =
    Array.isArray(branch?.coldChainFridges) && branch.coldChainFridges.length > 0
      ? branch.coldChainFridges
      : [
          { id: 'fridge_1', name: 'Fridge 1', tempC: 4.1, status: 'OK', lastSynced: '12 mins ago' },
          { id: 'fridge_2', name: 'Fridge 2', tempC: 3.8, status: 'OK', lastSynced: '12 mins ago' }
        ];

  const [selectedFridgeId, setSelectedFridgeId] = useState(fridges[0]?.id || 'fridge_1');
  const [tempValue, setTempValue] = useState(String(fridges[0]?.tempC ?? 4.1));

  const inventoryLogs = auditLogs
    .filter((log) => ['Inventory', 'Medicines', 'Store Profile'].includes(log.module))
    .slice(0, 5);

  const handleOpenTempModal = () => {
    const first = fridges[0];
    setSelectedFridgeId(first?.id || 'fridge_1');
    setTempValue(String(first?.tempC ?? 4.1));
    setTempModalOpen(true);
  };

  const handleTempSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(tempValue);
    if (Number.isNaN(numeric) || numeric < -10 || numeric > 35) {
      toast.error('Please enter a valid sensor temperature in °C.');
      return;
    }
    onLogFridgeTemp(selectedFridgeId, numeric);
    setTempModalOpen(false);
  };

  return (
    <section
      id="audit-log"
      aria-label="Recent Stock Adjustments and Cold-Chain Telemetry"
      className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch"
    >
      {/* Left: Recent Stock Adjustments Log (8 cols) */}
      <article className="xl:col-span-8 bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col gap-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-architectural">
          <h2 className="font-display text-headline-sm text-ink-charcoal">
            Recent Stock Adjustments Log
          </h2>
          <span className="font-label text-label-sm text-muted-slate tabular-nums">
            Latest {inventoryLogs.length} entries
          </span>
        </div>

        <div className="divide-y divide-border-architectural font-body text-body-sm">
          {inventoryLogs.map((entry) => {
            const pill = getActionPill(entry.action);
            return (
              <div
                key={entry.logId}
                className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold shrink-0 ${pill.cls}`}
                  >
                    {pill.label}
                  </span>
                  <span className="font-label text-label-md text-ink-charcoal leading-snug">
                    {entry.summary}
                  </span>
                </div>
                <span className="font-label text-label-sm text-muted-slate tabular-nums shrink-0">
                  {entry.actor} · {formatAuditTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      </article>

      {/* Right: Cold-Chain Fridges Temperature Widget (4 cols, Cerulean Tint) */}
      <article
        id="cold-chain-widget"
        className="xl:col-span-4 bg-cerulean-tint border border-cerulean-blue/35 rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Snowflake size={19} className="text-cerulean-blue shrink-0" aria-hidden="true" />
            <h2 className="font-display text-headline-sm text-on-cerulean-tint">
              Cold-Chain Fridges
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold text-primary tabular-nums">
            2°C–8°C Range
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {fridges.map((fr) => {
            const inRange = fr.tempC >= 2 && fr.tempC <= 8;
            return (
              <div
                key={fr.id}
                className="bg-card-surface border border-border-architectural rounded-lg p-3.5"
              >
                <span className="font-label text-label-sm text-muted-slate block">{fr.name}</span>
                <span
                  className={`font-display text-headline-md tabular-nums block mt-0.5 ${
                    inRange ? 'text-ink-charcoal' : 'text-accent-terracotta-strong'
                  }`}
                >
                  {Number(fr.tempC).toFixed(1)}°C
                </span>
                <span
                  className={`font-label text-[12px] font-semibold block mt-0.5 ${
                    inRange ? 'text-primary' : 'text-accent-terracotta-strong'
                  }`}
                >
                  {inRange ? 'OK · Logged' : 'Alert · Check'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cerulean-blue/25">
          <span className="font-body text-[12px] text-on-cerulean-tint tabular-nums">
            Synced {fridges[0]?.lastSynced || '12 mins ago'} · UPS active
          </span>
          <button
            type="button"
            onClick={handleOpenTempModal}
            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-cerulean-strong hover:opacity-95 text-on-cerulean font-label text-label-sm font-semibold border-0 cursor-pointer transition-opacity"
          >
            <Thermometer size={13} aria-hidden="true" />
            <span>Log Temp</span>
          </button>
        </div>
      </article>

      {/* Log Cold-Chain Temperature Modal */}
      <Modal
        open={tempModalOpen}
        onClose={() => setTempModalOpen(false)}
        title="Log Cold-Chain Fridge Temperature"
        description="Maintain 2°C to 8°C CDSCO compliance for insulin pens and vaccines."
        maxWidth={440}
      >
        <form onSubmit={handleTempSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="fridge-select"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Refrigeration Unit
            </label>
            <select
              id="fridge-select"
              value={selectedFridgeId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedFridgeId(nextId);
                const found = fridges.find((f) => f.id === nextId);
                if (found) setTempValue(String(found.tempC));
              }}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              {fridges.map((fr) => (
                <option key={fr.id} value={fr.id}>
                  {fr.name} (Current: {fr.tempC}°C)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="fridge-temp"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Measured Temperature (°C)
            </label>
            <input
              id="fridge-temp"
              type="number"
              step="0.1"
              required
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
            <span className="font-body text-[12px] text-muted-slate block mt-1">
              Safe compliance band: 2.0°C – 8.0°C
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
            <Button variant="secondary" onClick={() => setTempModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="cerulean">
              Save Sensor Reading
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
