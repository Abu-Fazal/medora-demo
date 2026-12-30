import { Check, Copy } from 'lucide-react';
import { ScrollReveal } from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

export default function DutyPharmacistsGrid({ staff = [], onCopyReg, copiedReg }) {
  if (!staff.length) return null;

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal">
          Duty &amp; Cold-Chain Pharmacists
        </h2>
        {copiedReg && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm tabular-nums"
          >
            <Check size={14} aria-hidden="true" />
            <span>Copied {copiedReg}</span>
          </span>
        )}
      </div>

      <ScrollReveal
        selector=".staff-card"
        stagger={0.09}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
      >
        {staff.map((member) => {
          const isCopied = copiedReg === member.regNo;
          const isMorning = /morning|8:00/i.test(member.shiftSummary || '');

          return (
            <article
              key={member.pharmacistId}
              className="staff-card bg-card-surface border border-border-architectural hover:border-border-strong rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col sm:flex-row gap-5 items-start transition-colors duration-state-change min-w-0"
            >
              <img
                src={member.photoUrl || '/images/pharmacist-verma.png'}
                alt={`${member.name}, ${member.qualification} Pharmacist`}
                loading="lazy"
                data-cursor="STAFF"
                onError={(e) => {
                  if (e.currentTarget.getAttribute('src') !== '/images/pharmacist-verma.png') {
                    e.currentTarget.src = '/images/pharmacist-verma.png';
                  }
                }}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg object-cover object-top border border-border-architectural shrink-0 bg-stone-surface"
              />

              <div className="flex-1 min-w-0 w-full flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={isMorning ? 'primary' : 'amber'} dot={member.onDutyNow} tabular>
                      {member.shiftSummary || 'Registered Duty Shift'}
                    </Badge>
                    <Badge variant="cerulean">{member.qualification}</Badge>
                  </div>

                  <h3 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal leading-snug mt-0.5">
                    {member.name}
                  </h3>

                  <p className="font-body text-body-sm text-muted-slate leading-relaxed">
                    {member.roleTitle} · {(member.specializations || []).join(', ')}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-architectural mt-1">
                  <span className="font-label text-label-sm font-medium text-ink-charcoal tabular-nums break-words">
                    Reg: {member.regNo}
                  </span>

                  <button
                    type="button"
                    onClick={() => onCopyReg?.(member.regNo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-stone-surface hover:bg-card-surface font-label text-label-sm text-ink-charcoal transition-colors duration-state-change cursor-pointer shrink-0"
                  >
                    {isCopied ? (
                      <Check size={13} className="text-primary" aria-hidden="true" />
                    ) : (
                      <Copy size={13} aria-hidden="true" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy Reg. No.'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </ScrollReveal>
    </section>
  );
}
