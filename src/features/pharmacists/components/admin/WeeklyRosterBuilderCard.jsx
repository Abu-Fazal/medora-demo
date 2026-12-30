import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../../../shared/ui';

const SHIFT_COLUMNS = [
  { key: 'Morning', label: 'Morning Shift (8 AM – 2 PM)' },
  { key: 'Evening', label: 'Afternoon / Evening (2 PM – 8 PM)' },
  { key: 'Night', label: 'Night / Closing (8 PM – 11 PM)' }
];

export default function WeeklyRosterBuilderCard({ staff = [], initialMatrix = [], onSaveRoster }) {
  const [matrix, setMatrix] = useState(initialMatrix);
  const [isDirty, setIsDirty] = useState(false);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  useEffect(() => {
    setMatrix(initialMatrix);
    setIsDirty(false);
  }, [initialMatrix]);

  const handleCellChange = (dayName, slotKey, pharmacistId) => {
    setMatrix((prev) =>
      prev.map((row) => (row.day === dayName ? { ...row, [slotKey]: pharmacistId } : row))
    );
    setIsDirty(true);
  };

  const handleSave = () => {
    onSaveRoster(matrix);
    setIsDirty(false);
  };

  return (
    <section
      aria-label="Weekly Duty Roster Builder"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-border-architectural flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-headline-sm text-ink-charcoal">
              Weekly Duty Roster Builder
            </h2>
            {isDirty && (
              <span className="px-2 py-0.5 rounded-full bg-amber-tint text-on-amber-tint font-label text-[11px] font-semibold">
                Unsaved roster edits
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Assign a registered pharmacist to every open counter shift (syncs to /pharmacist)
          </p>
        </div>

        <Button variant="accent" size="md" onClick={handleSave}>
          <RefreshCw size={15} aria-hidden="true" />
          <span>Save Roster &amp; Sync</span>
        </Button>
      </div>

      {/* Desktop / Tablet Matrix Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate tabular-nums">
              <th scope="col" className="py-3 px-4 w-36 font-semibold">
                Day
              </th>
              {SHIFT_COLUMNS.map((col) => (
                <th key={col.key} scope="col" className="py-3 px-4 font-semibold">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal">
            {matrix.map((row) => {
              const isToday = row.day?.toLowerCase() === todayName.toLowerCase();
              return (
                <tr key={row.day} className={isToday ? 'bg-primary-tint/35' : 'bg-card-surface'}>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-label text-label-md font-semibold ${
                          isToday ? 'text-primary' : 'text-ink-charcoal'
                        }`}
                      >
                        {row.day}
                      </span>
                      {isToday && (
                        <span className="px-2 py-0.5 rounded-full bg-card-surface border border-primary/30 font-label text-[10px] font-semibold text-primary">
                          Today
                        </span>
                      )}
                    </div>
                  </td>

                  {SHIFT_COLUMNS.map((col) => {
                    const isSundayNight = row.day === 'Sunday' && col.key === 'Night';
                    return (
                      <td key={col.key} className="py-2.5 px-4">
                        <select
                          aria-label={`${row.day} ${col.key} shift pharmacist`}
                          value={row[col.key] || ''}
                          onChange={(e) => handleCellChange(row.day, col.key, e.target.value)}
                          className={`w-full rounded border px-2.5 py-1.5 font-label text-label-sm text-ink-charcoal cursor-pointer focus:outline-none focus:border-primary ${
                            isToday
                              ? 'border-primary/60 bg-card-surface'
                              : 'border-border-architectural bg-page-canvas'
                          }`}
                        >
                          <option value="">
                            {isSundayNight ? 'Closes 10:00 PM (Off)' : '— Unassigned —'}
                          </option>
                          {staff.map((person) => (
                            <option key={person.pharmacistId} value={person.pharmacistId}>
                              ● {person.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Day Cards (< md, 320px safe) */}
      <div className="md:hidden divide-y divide-border-architectural">
        {matrix.map((row) => {
          const isToday = row.day?.toLowerCase() === todayName.toLowerCase();
          return (
            <div
              key={row.day}
              className={`p-4 flex flex-col gap-3 ${isToday ? 'bg-primary-tint/30' : 'bg-card-surface'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-display text-label-lg font-semibold ${
                    isToday ? 'text-primary' : 'text-ink-charcoal'
                  }`}
                >
                  {row.day}
                </span>
                {isToday && (
                  <span className="px-2 py-0.5 rounded-full bg-card-surface border border-primary/30 font-label text-[11px] font-semibold text-primary">
                    Today
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {SHIFT_COLUMNS.map((col) => {
                  const isSundayNight = row.day === 'Sunday' && col.key === 'Night';
                  return (
                    <div key={col.key}>
                      <label className="block font-label text-[11px] text-muted-slate mb-1 tabular-nums">
                        {col.label}
                      </label>
                      <select
                        aria-label={`${row.day} ${col.key} shift pharmacist`}
                        value={row[col.key] || ''}
                        onChange={(e) => handleCellChange(row.day, col.key, e.target.value)}
                        className="w-full rounded border border-border-architectural bg-page-canvas px-2.5 py-2 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
                      >
                        <option value="">
                          {isSundayNight ? 'Closes 10:00 PM (Off)' : '— Unassigned —'}
                        </option>
                        {staff.map((person) => (
                          <option key={person.pharmacistId} value={person.pharmacistId}>
                            ● {person.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
