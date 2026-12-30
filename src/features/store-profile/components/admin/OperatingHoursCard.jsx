import toast from 'react-hot-toast';
import { CalendarCheck2 } from 'lucide-react';
import { Toggle } from '../../../../shared/ui';

const HOLIDAY_OPTIONS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
  'Gazetted Holidays'
];

const SHORT_TO_DAY = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday'
};

export default function OperatingHoursCard({
  draft,
  onToggleHoliday,
  onUpdateHourRow,
  onAddHolidayException
}) {
  const holidays = Array.isArray(draft.weeklyHolidays) ? draft.weeklyHolidays : [];
  const hours = Array.isArray(draft.hours) ? draft.hours : [];

  const handleExceptionClick = () => {
    onAddHolidayException();
    toast.success('Added 24×7 Holiday Exception note (Jan 26, 2027) to schedule');
  };

  return (
    <section
      aria-labelledby="hours-heading"
      className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 pb-4 border-b border-border-architectural">
        <div>
          <h2 id="hours-heading" className="font-display text-headline-sm text-ink-charcoal">
            4. Weekly Operating Hours &amp; Holidays
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Store opening times &amp; weekly holidays synced to live status badges
          </p>
        </div>

        <button
          type="button"
          onClick={handleExceptionClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-amber-turmeric/40 bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold hover:opacity-90 cursor-pointer shrink-0 transition-opacity"
        >
          <CalendarCheck2 size={15} className="text-amber-turmeric shrink-0" aria-hidden="true" />
          <span>24×7 Holiday Exception</span>
        </button>
      </div>

      {/* Weekly Holidays Multi-Select Toggles */}
      <div className="bg-stone-surface border border-border-architectural rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <span className="font-label text-label-sm font-semibold text-ink-charcoal">
          Weekly Holidays (Multi-Select):
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {HOLIDAY_OPTIONS.map((tag) => {
            const active = holidays.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleHoliday(tag, SHORT_TO_DAY[tag] || null)}
                className={`px-2.5 py-1 rounded-full border font-label text-label-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-terracotta-tint border-accent-terracotta/50 text-on-terracotta-tint font-semibold'
                    : 'bg-card-surface border-border-architectural text-ink-charcoal hover:bg-page-canvas'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mon–Sun Operating Hours Table */}
      <div className="overflow-x-auto border border-border-architectural rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
            <tr>
              <th scope="col" className="py-2.5 px-3.5 font-semibold">
                Day
              </th>
              <th scope="col" className="py-2.5 px-3.5 font-semibold">
                Opens
              </th>
              <th scope="col" className="py-2.5 px-3.5 font-semibold">
                Closes
              </th>
              <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                Closed
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal tabular-nums">
            {hours.map((row) => (
              <tr
                key={row.day}
                className={row.closed ? 'bg-stone-surface/60' : 'bg-card-surface'}
              >
                <td className="py-2.5 px-3.5 font-label text-label-sm font-semibold text-ink-charcoal whitespace-nowrap">
                  {row.day}
                </td>
                <td className="py-2.5 px-3.5">
                  <input
                    type="time"
                    value={row.open || '08:00'}
                    disabled={row.closed}
                    aria-label={`${row.day} opening time`}
                    onChange={(e) => onUpdateHourRow(row.day, { open: e.target.value })}
                    className="rounded border border-border-architectural bg-card-surface px-2 py-1 text-body-sm text-ink-charcoal tabular-nums disabled:opacity-45 focus:outline-none focus:border-primary"
                  />
                </td>
                <td className="py-2.5 px-3.5">
                  <input
                    type="time"
                    value={row.close || '23:00'}
                    disabled={row.closed}
                    aria-label={`${row.day} closing time`}
                    onChange={(e) => onUpdateHourRow(row.day, { close: e.target.value })}
                    className="rounded border border-border-architectural bg-card-surface px-2 py-1 text-body-sm text-ink-charcoal tabular-nums disabled:opacity-45 focus:outline-none focus:border-primary"
                  />
                </td>
                <td className="py-2.5 px-3.5 text-right">
                  <div className="inline-flex justify-end">
                    <Toggle
                      checked={Boolean(row.closed)}
                      onChange={(closed) => onUpdateHourRow(row.day, { closed })}
                      ariaLabel={`Mark ${row.day} closed`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
