import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { ArrowRight, Building2, CalendarClock, Check, CircleCheck } from 'lucide-react';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { inventoryService } from '../../../services';
import { ADMIN_MOTION, TextMaskReveal } from '../../../shared/animations';

const TIMEFRAMES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' }
];

function formatDateShort(isoDate) {
  if (!isoDate) return '28 Dec 2026';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function getGreetingByHour() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardHeaderBar({
  branch,
  settings,
  user,
  timeframe,
  onTimeframeChange
}) {
  const auditCompleted = settings?.weeklyAuditStatus === 'COMPLETED';
  const lastUpdatedLabel = formatDateShort(settings?.weeklyLastUpdated || '2026-12-28');
  const isOpen = branch?.isOpenPublic !== false;

  const displayName = user?.name
    ? user.name.startsWith('Dr.')
      ? `Dr. ${user.name.split(' ').slice(-1)[0]}`
      : user.name.split(',')[0]
    : 'Dr. Verma';

  const handleMarkWeeklyAuditDone = () => {
    inventoryService.markWeeklyAuditDone();
    toast.success('Weekly stock compliance audit marked Completed');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Active Store Identity Mini-Header */}
      <section
        aria-label="Active Store Identity"
        className="bg-card-surface border border-border-architectural rounded-lg px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="font-display text-label-lg font-semibold text-ink-charcoal">
            {branch?.name || 'Medora Apothecary & Retail Pharmacy'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums">
            {branch?.licenceNo || 'DL-ND/20/2026/048192'}
          </span>
        </div>

        <Link
          to={ADMIN_ROUTES.STORE_PROFILE}
          className="adm-press group inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-surface border border-border-architectural hover:border-primary/50 font-label text-label-sm text-ink-charcoal hover:bg-page-canvas shrink-0"
        >
          <Building2 size={14} className="adm-icon text-primary shrink-0" aria-hidden="true" />
          <span>{branch?.shortName || 'Greater Kailash II (Main)'}</span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              isOpen
                ? 'bg-primary-tint text-on-primary-tint'
                : 'bg-terracotta-tint text-on-terracotta-tint'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-primary animate-pulse' : 'bg-accent-terracotta'}`}
              aria-hidden="true"
            />
            {isOpen ? 'Active Branch' : 'Paused'}
          </span>
        </Link>
      </section>

      {/* 2. Weekly Stock Update Compliance Banner */}
      <section
        aria-label="Weekly Stock Update Compliance Reminder"
        className={`rounded-lg px-4 sm:px-6 py-3.5 border border-l-4 flex flex-wrap items-center justify-between gap-3 transition-colors ${
          auditCompleted
            ? 'bg-primary-tint border-primary/30 border-l-primary'
            : 'bg-amber-tint border-amber-turmeric/40 border-l-amber-turmeric'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          {auditCompleted ? (
            <CircleCheck size={18} className="text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          ) : (
            <CalendarClock
              size={18}
              className="text-amber-turmeric shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
          )}
          <p
            className={`font-body text-body-sm tabular-nums leading-snug ${
              auditCompleted ? 'text-on-primary-tint' : 'text-on-amber-tint'
            }`}
          >
            {auditCompleted ? (
              <>
                <strong className="font-semibold">Weekly Stock Audit Completed</strong> · Verified
                on {lastUpdatedLabel}
              </>
            ) : (
              <>
                <strong className="font-semibold">Weekly Stock Update Due in 2 Days</strong> · Last
                Updated: {lastUpdatedLabel}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!auditCompleted && (
            <button
              type="button"
              onClick={handleMarkWeeklyAuditDone}
              className="adm-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-card-surface border border-border-architectural hover:border-primary/50 text-ink-charcoal hover:bg-stone-surface font-label text-label-sm font-semibold cursor-pointer"
            >
              <Check size={14} className="text-primary" aria-hidden="true" />
              <span>Mark Audit Done</span>
            </button>
          )}
          <Link
            to={ADMIN_ROUTES.INVENTORY}
            className="adm-press group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-sm font-semibold"
          >
            <span>Update Stock Now</span>
            <ArrowRight size={14} aria-hidden="true" className="adm-arrow" />
          </Link>
        </div>
      </section>

      {/* 3. Greeting Row + Timeframe Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
        <div className="min-w-0">
          <TextMaskReveal immediate>
            <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
              {getGreetingByHour()}, {displayName}
            </h1>
          </TextMaskReveal>
          <p className="font-label text-label-md text-muted-slate tabular-nums mt-1">
            Wednesday, 30 Dec 2026 · Shift: 9:00 AM – 5:00 PM · {branch?.shortName || 'GK-II Main'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Dashboard timeframe filter"
          className="self-start md:self-auto inline-flex items-center gap-1 bg-card-surface border border-border-architectural rounded-lg p-1 shrink-0"
        >
          {TIMEFRAMES.map((item) => {
            const active = timeframe === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => onTimeframeChange(item.key)}
                className={`relative px-3.5 py-1.5 rounded font-label text-label-sm font-semibold border-0 cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'text-on-primary'
                    : 'bg-transparent text-muted-slate hover:text-ink-charcoal hover:bg-stone-surface'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-timeframe-pill"
                    transition={ADMIN_MOTION.springPill}
                    aria-hidden="true"
                    className="absolute inset-0 rounded bg-primary pointer-events-none"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
