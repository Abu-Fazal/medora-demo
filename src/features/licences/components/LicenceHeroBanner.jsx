import { ShieldCheck } from 'lucide-react';
import { formatMonthYear } from '../../../core/utils/formatters';
import { CardReveal, CropTextReveal } from '../../../shared/animations';

export default function LicenceHeroBanner({ licences = [], summary }) {
  const latestInspection =
    licences.flatMap((l) => l.inspections || [])[0] || {
      date: '2026-10-18',
      inspector: 'Drugs Inspector S. K. Sharma (South Zone)',
      result: 'Passed'
    };

  return (
    <section
      id="licences-hero"
      className="bg-forest-pine text-on-forest-pine border-b border-primary/40 bg-[linear-gradient(to_right,rgba(15,118,110,0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.16)_1px,transparent_1px)] bg-[size:36px_36px]"
    >
      <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-10 sm:py-12 lg:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex flex-col items-start gap-4 sm:gap-5 max-w-3xl min-w-0">
          <CardReveal immediate delay={0} y={18} duration={1.1}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
              <ShieldCheck size={15} aria-hidden="true" className="shrink-0" />
              <span>Statutory Public Registry</span>
            </div>
          </CardReveal>

          <CropTextReveal
            as="h1"
            variant="heading"
            immediate
            delay={0.05}
            text="Official Drug Licences & Regulatory Compliance"
            accentPhrase="Regulatory Compliance"
            accentClassName="text-primary-tint"
            className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] leading-[1.16] font-extrabold tracking-[-0.025em] text-on-forest-pine break-words"
          />

          <CropTextReveal
            as="p"
            variant="paragraph"
            immediate
            delay={0.22}
            text="Medora Apothecary operates in full compliance with the Drugs and Cosmetics Act, 1940 & Rules, 1945 under the Drugs Control Department, Government of NCT Delhi."
            className="font-body text-[15px] sm:text-body-lg text-primary-tint max-w-[60ch] leading-relaxed"
          />
        </div>

        {/* Inspection Summary Card */}
        <CardReveal
          immediate
          delay={0.26}
          y={40}
          duration={1.55}
          className="w-full lg:w-auto lg:min-w-[300px] lg:max-w-[360px] shrink-0"
        >
          <div className="cb-bento-card bg-card-surface text-ink-charcoal border border-border-architectural hover:border-primary/50 rounded-xl p-5 sm:p-6 flex flex-col gap-2.5">
            <span className="inline-flex self-start items-center gap-2 px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm tabular-nums">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span>
                Last Inspected: {formatMonthYear(latestInspection.date)} · {latestInspection.result}
              </span>
            </span>
            <p className="font-display text-headline-sm text-ink-charcoal mt-1">
              Zero Non-Compliance Remarks
            </p>
            <p className="font-body text-body-sm text-muted-slate leading-relaxed">
              Inspected by {latestInspection.inspector}.
            </p>
            <div className="pt-2.5 mt-1 border-t border-border-architectural flex items-center justify-between font-label text-label-sm tabular-nums">
              <span className="text-muted-slate">Active Certificates</span>
              <span className="text-primary font-semibold">
                {summary?.validCount || licences.length} / {summary?.total || licences.length} Valid
              </span>
            </div>
          </div>
        </CardReveal>
      </div>
    </section>
  );
}
