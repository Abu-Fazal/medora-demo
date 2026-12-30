import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { MagneticButton, ScrollReveal } from '../../../shared/animations';
import { Button } from '../../../shared/ui';

export default function FounderQuoteSection({ primaryPharmacist }) {
  const founderName = primaryPharmacist
    ? `${primaryPharmacist.name}, ${primaryPharmacist.qualification?.split(' ')[0] || 'M.Pharm'}`
    : 'Dr. Rajesh Verma, M.Pharm';
  const council = primaryPharmacist?.council || 'Delhi State Pharmacy Council';
  const regNo = primaryPharmacist?.regNo || 'DL/SPC/2014/09184';

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20">
      <ScrollReveal>
        <div className="bg-forest-pine text-on-forest-pine rounded-xl p-6 sm:p-8 lg:p-12 border border-border-architectural flex flex-col gap-6 lg:gap-8">
          <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm">
            Founder&apos;s Ethics Pledge
          </span>

          <blockquote className="font-display text-[22px] sm:text-[28px] lg:text-headline-lg 2xl:text-[40px] leading-[1.24] text-on-forest-pine max-w-4xl">
            &ldquo;A neighborhood pharmacy is not a warehouse. Every prescription we fill carries a
            family&apos;s trust, so we never compromise on cold-chain integrity, batch provenance,
            or honest pharmacist counsel.&rdquo;
          </blockquote>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-5 border-t border-primary/40">
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-forest-pine">{founderName}</p>
              <p className="font-body text-body-sm text-primary-tint tabular-nums mt-0.5 break-words">
                Founder &amp; Chief Pharmacist · {council} Reg: {regNo}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <MagneticButton
                as={Link}
                to={PUBLIC_ROUTES.LICENCES}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-lg transition-colors duration-state-change"
              >
                <span>Verify Our Drug Licences</span>
                <ArrowRight size={16} aria-hidden="true" />
              </MagneticButton>

              <Button
                as={Link}
                to={PUBLIC_ROUTES.PHARMACIST}
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Meet Our Pharmacists
              </Button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
