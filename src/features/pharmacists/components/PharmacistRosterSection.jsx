import { useMemo } from 'react';
import { Info } from 'lucide-react';
import { CardReveal, CropTextReveal } from '../../../shared/animations';
import { Badge, DataTable } from '../../../shared/ui';

export default function PharmacistRosterSection({ matrix = [], staff = [] }) {
  const staffMap = useMemo(
    () => new Map(staff.map((p) => [p.pharmacistId, p])),
    [staff]
  );

  const renderStaffCell = (pharmacistId, fallbackLabel) => {
    const member = staffMap.get(pharmacistId);
    if (!member) {
      return <span className="font-body text-body-sm text-muted-slate">{fallbackLabel}</span>;
    }
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-label text-label-md font-medium text-ink-charcoal">
          {member.name}
        </span>
        <span className="font-label text-[11px] text-muted-slate">
          ({member.qualification?.split(' ')[0] || 'Reg.'})
        </span>
      </div>
    );
  };

  const columns = [
    {
      key: 'day',
      header: 'Day',
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-label text-label-md font-semibold text-ink-charcoal">
            {row.day}
          </span>
          {row.day === 'Sunday' && <Badge variant="stone">Weekend Hours</Badge>}
        </div>
      )
    },
    {
      key: 'Morning',
      header: 'Morning Shift (8:00 AM – 4:00 PM)',
      render: (row) => renderStaffCell(row.Morning, 'Duty Pharmacist Assigned')
    },
    {
      key: 'Evening',
      header: 'Evening Shift (2:00 PM – 10:00 PM)',
      render: (row) => renderStaffCell(row.Evening, 'Duty Pharmacist Assigned')
    },
    {
      key: 'Night',
      header: 'Late Desk (10:00 PM – 11:00 PM)',
      render: (row) => renderStaffCell(row.Night, 'Emergency Desk / On-Call')
    }
  ];

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20 flex flex-col gap-8">
      {/* Consultation & Scope Policy Advisory Banner */}
      <CardReveal y={44} duration={1.45}>
        <div className="cb-bento-card bg-amber-tint border border-border-architectural hover:border-amber-turmeric/40 rounded-xl p-5 sm:p-6 flex items-start gap-3.5 transition-colors duration-state-change">
          <Info size={20} className="text-on-amber-tint shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-display text-headline-sm text-on-amber-tint">
              Consultation &amp; Scope Policy
            </h3>
            <p className="font-body text-body-md text-ink-charcoal mt-1 leading-relaxed">
              Free dosage &amp; interaction check at counter; we never replace a doctor&apos;s
              diagnosis. Schedule H and H1 medicines are dispensed strictly against valid medical
              prescriptions.
            </p>
          </div>
        </div>
      </CardReveal>

      {/* Live Weekly Duty Roster Table */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <CropTextReveal
              as="h2"
              text="Weekly Pharmacist Duty Roster"
              accentPhrase="Duty Roster"
              accentClassName="text-primary"
              className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
            />
            <CropTextReveal
              as="p"
              variant="paragraph"
              delay={0.12}
              text="Live 7-day shift coverage synced directly from our pharmacy staffing roster."
              className="font-body text-body-md text-muted-slate mt-1"
            />
          </div>
          <Badge variant="primary" dot>
            100% Pharmacist-Supervised Shifts
          </Badge>
        </div>

        <CardReveal y={36} duration={1.35}>
          <DataTable columns={columns} rows={matrix} rowKey="day" />
        </CardReveal>
      </div>
    </section>
  );
}
