import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, BellRing, MessageCircle, Phone } from 'lucide-react';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { buildRefillReminderMessage, patientCareService } from '../../../services/patientCare.service';
import { Badge } from '../../../shared/ui';

function cleanDigits(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

export default function RefillRemindersWidgetCard({ refills = [], pendingAppointments = 0 }) {
  const urgentList = refills
    .filter(
      (r) =>
        r.refillUrgency === 'OVERDUE' ||
        r.refillUrgency === 'ENDS_TODAY' ||
        r.refillUrgency === 'ENDS_TOMORROW' ||
        r.refillUrgency === 'DUE_SOON'
    )
    .slice(0, 4);

  const handleQuickWhatsApp = (row) => {
    const msg = buildRefillReminderMessage(row);
    patientCareService.logReminder(row.refillId, { channel: 'WHATSAPP', message: msg });
    toast.success(`Refill reminder sent & logged for ${row.customerName}`);
    window.open(
      `https://wa.me/${cleanDigits(row.phone)}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section
      aria-label="Customer Refill Reminders Report"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-border-architectural flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5">
          <BellRing
            size={18}
            className={`text-accent-terracotta-strong shrink-0 mt-0.5 sm:mt-0 ${
              urgentList.length > 0 ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-headline-sm text-ink-charcoal">
              Customer Medicine Refill Reminders Report
            </h2>
            <p className="font-body text-body-sm text-muted-slate">
              Patients whose medicines end tomorrow, today, or are overdue — call or WhatsApp directly
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {pendingAppointments > 0 && (
            <Link
              to={`${ADMIN_ROUTES.REFILLS}?tab=appointments`}
              className="px-2.5 py-1 rounded-full bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold hover:opacity-90"
            >
              {pendingAppointments} Pending Appointment{pendingAppointments === 1 ? '' : 's'}
            </Link>
          )}
          <Link
            to={ADMIN_ROUTES.REFILLS}
            className="group inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline"
          >
            <span>Open Full Refill Register</span>
            <ArrowRight size={14} aria-hidden="true" className="adm-arrow" />
          </Link>
        </div>
      </div>

      {urgentList.length === 0 ? (
        <div className="px-6 py-5 font-body text-body-sm text-muted-slate">
          All tracked patient medicine courses have more than 3 days remaining.
        </div>
      ) : (
        <div className="divide-y divide-border-architectural">
          {urgentList.map((row) => {
            const digits = cleanDigits(row.phone);
            const isCritical =
              row.refillUrgency === 'OVERDUE' ||
              row.refillUrgency === 'ENDS_TODAY' ||
              row.refillUrgency === 'ENDS_TOMORROW';

            return (
              <div
                key={row.refillId}
                className={`adm-row px-5 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  isCritical ? 'bg-terracotta-tint/15' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-md font-semibold text-ink-charcoal">
                      {row.customerName}
                    </span>
                    <Badge variant={isCritical ? 'terracotta' : 'amber'} dot={isCritical}>
                      {row.urgencyLabel}
                    </Badge>
                    {row.reminderSent && <Badge variant="primary">Reminded</Badge>}
                  </div>
                  <p className="font-body text-body-sm text-ink-charcoal mt-0.5">
                    <strong>{row.medicineName}</strong> ({row.quantityDispensed})
                  </p>
                  <p className="font-label text-[12px] text-muted-slate tabular-nums mt-0.5">
                    Taken: {formatDateDDMMMYYYY(row.purchaseDate)} · Course: {row.durationDays} days ·
                    Ends: <strong className="text-accent-terracotta-strong">{formatDateDDMMMYYYY(row.endDate)}</strong> ·
                    Next Visit: <strong className="text-primary">{formatDateDDMMMYYYY(row.nextVisitDate)}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`tel:+${digits}`}
                    onClick={() =>
                      patientCareService.logReminder(row.refillId, { channel: 'CALL' })
                    }
                    className="adm-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface hover:border-primary/40 font-label text-label-sm font-semibold text-ink-charcoal"
                  >
                    <Phone size={13} className="text-primary" aria-hidden="true" />
                    <span>Call ({row.phone})</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleQuickWhatsApp(row)}
                    className="adm-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-sm font-semibold border-0 cursor-pointer"
                  >
                    <MessageCircle size={13} aria-hidden="true" />
                    <span>WhatsApp Reminder</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
