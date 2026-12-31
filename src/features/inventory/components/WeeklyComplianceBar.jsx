import { CircleCheck, ClipboardCheck, RotateCcw } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';

export default function WeeklyComplianceBar({
  settings,
  onMarkWeeklyDone,
  onResetWeeklyStatus
}) {
  const isCompleted = settings?.weeklyAuditStatus === 'COMPLETED';
  const lastUpdated = formatDateDDMMMYYYY(settings?.weeklyLastUpdated || '2026-12-28');

  return (
    <section
      aria-label="Weekly Stock Update Compliance"
      className={`rounded-lg px-4 sm:px-5 py-3 border flex flex-wrap items-center justify-between gap-3 transition-colors ${
        isCompleted
          ? 'bg-primary-tint border-primary/35'
          : 'bg-amber-tint border-amber-turmeric/40'
      }`}
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        {isCompleted ? (
          <CircleCheck size={18} className="text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        ) : (
          <ClipboardCheck
            size={18}
            className="text-amber-turmeric shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full border font-label text-label-sm font-semibold ${
              isCompleted
                ? 'bg-card-surface border-primary/30 text-primary'
                : 'bg-card-surface border-amber-turmeric/40 text-on-amber-tint'
            }`}
          >
            Weekly Audit Status: {isCompleted ? 'Completed' : 'Pending'}
          </span>
          <span
            className={`font-body text-body-sm tabular-nums ${
              isCompleted ? 'text-on-primary-tint' : 'text-on-amber-tint'
            }`}
          >
            Last Updated: <strong className="font-label font-semibold">{lastUpdated}</strong>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isCompleted ? (
          <button
            type="button"
            onClick={onResetWeeklyStatus}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface font-label text-label-sm font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Re-open Weekly Audit</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onMarkWeeklyDone}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-forest-pine hover:bg-forest-pine-hover text-on-forest-pine font-label text-label-sm font-semibold cursor-pointer border-0 transition-colors"
          >
            <CircleCheck size={14} aria-hidden="true" />
            <span>Mark Weekly Done</span>
          </button>
        )}
      </div>
    </section>
  );
}
