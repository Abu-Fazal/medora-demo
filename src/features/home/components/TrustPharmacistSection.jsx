import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import {
  ClipMediaReveal,
  CropTextReveal,
  CubertoButton,
  ScrollStaggerGroup
} from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

export default function TrustPharmacistSection({ copy, branch, licences = [], primaryPharmacist }) {
  const form20 = licences.find((l) => l.formType === '20') || licences[0];
  const gstLic = licences.find((l) => l.formType === 'GST');

  return (
    <section
      id="licences"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-12 lg:py-16 2xl:py-20"
    >
      <div className="mb-8">
        <CropTextReveal
          as="h2"
          variant="heading"
          text={copy?.heading || 'Why Patients Trust Medora'}
          className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
        />
        <CropTextReveal
          as="p"
          variant="paragraph"
          delay={0.14}
          text={
            copy?.subheading ||
            'Transparent statutory licensing paired with direct access to our registered clinical pharmacist.'
          }
          className="font-body text-body-md text-muted-slate mt-1.5"
        />
      </div>

      <ScrollStaggerGroup
        selector=".trust-card"
        y={56}
        duration={1.65}
        stagger={0.14}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch"
      >
        {/* Left: Framed Drug Licence Verification Preview Card */}
        <div className="trust-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-6 min-w-0">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-architectural pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-primary shrink-0" aria-hidden="true" />
                <span className="font-display text-headline-sm text-ink-charcoal">
                  Drug Licence Verification
                </span>
              </div>
              <Badge variant="primary" dot>
                Active · Verified
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-surface border border-border-architectural rounded-lg p-4">
              <div className="min-w-0">
                <p className="font-label text-label-sm text-muted-slate">
                  Form 20 &amp; 21 Retail Licence
                </p>
                <p className="font-label text-label-lg text-ink-charcoal tabular-nums break-words mt-1">
                  {form20?.number || branch?.licenceNo || 'DL-ND/20/2026/048192'}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-sm text-muted-slate">Valid Through</p>
                <p className="font-label text-label-lg text-ink-charcoal tabular-nums mt-1">
                  {form20?.validUntil ? formatDateDDMMMYYYY(form20.validUntil) : '31 Dec 2029'}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-sm text-muted-slate">Issuing Authority</p>
                <p className="font-body text-body-sm text-ink-charcoal mt-1 leading-snug">
                  {form20?.authority || 'Drugs Control Dept., Govt. of NCT Delhi'}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-sm text-muted-slate">GSTIN</p>
                <p className="font-label text-label-md text-ink-charcoal tabular-nums break-words mt-1">
                  {gstLic?.number || branch?.gstin || '07AABCM4821K1Z9'}
                </p>
              </div>
            </div>

            <p className="font-body text-body-md text-muted-slate leading-relaxed">
              All Schedule H, H1, and X prescriptions are logged against valid clinician
              registration numbers and dispensed with computerized batch &amp; expiry records.
            </p>
          </div>

          <div className="pt-4 border-t border-border-architectural flex flex-wrap items-center justify-between gap-3">
            <Link
              to={PUBLIC_ROUTES.LICENCES}
              className="group inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
            >
              <span>Inspect Full Licence Details</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-500 ease-out group-hover:translate-x-1"
              />
            </Link>
            <span className="font-label text-label-sm text-muted-slate">Public Record</span>
          </div>
        </div>

        {/* Right: Lead Pharmacist Portrait Card */}
        <div
          id="pharmacist"
          className="trust-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-6 min-w-0"
        >
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <ClipMediaReveal
              src={primaryPharmacist?.photoUrl || '/images/pharmacist-verma.png'}
              fallbackSrc="/images/pharmacist-verma.png"
              alt={`${primaryPharmacist?.name || 'Dr. Rajesh Verma'}, Lead Pharmacist at Medora Apothecary`}
              delay={0.12}
              enableParallax={false}
              loading="lazy"
              data-cursor="PROFILE"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-border-architectural shrink-0 bg-stone-surface"
            />
            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              <Badge variant="cerulean" className="self-start">
                Chief Dispensing Pharmacist
              </Badge>
              <h3 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mt-1 leading-snug">
                {primaryPharmacist
                  ? `${primaryPharmacist.name}, ${primaryPharmacist.qualification?.split(' ')[0] || 'M.Pharm'}`
                  : 'Dr. Rajesh Verma, M.Pharm'}
              </h3>
              <p className="font-label text-label-md text-primary tabular-nums break-words">
                {primaryPharmacist?.council || 'Delhi State Pharmacy Council'} Reg:{' '}
                {primaryPharmacist?.regNo || 'DL/SPC/2014/09184'}
              </p>
              <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
                {primaryPharmacist?.experienceYrs || 15}+ years in clinical pharmacology,{' '}
                {(primaryPharmacist?.specializations || [
                  'Diabetes Counseling',
                  'Pediatric Dosing',
                  'Drug Interactions'
                ])
                  .join(', ')
                  .toLowerCase()}
                .
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-surface border border-border-architectural rounded-lg p-4">
            <div className="min-w-0">
              <p className="font-label text-label-sm text-muted-slate">Consultation Hours</p>
              <p className="font-label text-label-md text-ink-charcoal tabular-nums mt-1">
                {primaryPharmacist?.shiftSummary || 'Mon-Sat · 9:00 AM - 5:00 PM'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-muted-slate">Desk Support</p>
              <p className="font-label text-label-md text-ink-charcoal mt-1">
                Drug-interaction &amp; cold-chain advice
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border-architectural flex flex-wrap items-center justify-between gap-4">
            <CubertoButton
              as={Link}
              to={PUBLIC_ROUTES.PHARMACIST}
              variant="forest"
              className="px-4 py-2.5 text-label-md"
            >
              Meet Our Pharmacist
            </CubertoButton>
            <span className="font-label text-label-sm text-muted-slate">Walk-in &amp; Tele-desk</span>
          </div>
        </div>
      </ScrollStaggerGroup>
    </section>
  );
}
