import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Gavel, Printer } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import { CardReveal, CropTextReveal, PageTransition, ScrollStaggerGroup } from '../../shared/animations';
import LegalTocSidebar from './components/LegalTocSidebar';
import ReturnPolicyMatrix from './components/ReturnPolicyMatrix';

const TERMS_SECTIONS = [
  { id: 'term-01', label: '01. Acceptance of Terms' },
  { id: 'term-02', label: '02. Informational Stock & Pricing' },
  { id: 'term-03', label: '03. Prescription Verification Rules' },
  { id: 'term-04', label: '04. Return & Exchange Policy' },
  { id: 'term-05', label: '05. Cold-Chain Non-Returnability' },
  { id: 'term-06', label: '06. Medical Disclaimer' },
  { id: 'term-07', label: '07. Governing Law & Jurisdiction' }
];

export default function TermsPage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  const [activeSectionId, setActiveSectionId] = useState('term-01');
  const [printNoteVisible, setPrintNoteVisible] = useState(false);

  useEffect(() => {
    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSectionId(TERMS_SECTIONS[TERMS_SECTIONS.length - 1].id);
        return;
      }

      let currentId = TERMS_SECTIONS[0].id;
      for (const sec of TERMS_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 152) {
          currentId = sec.id;
        }
      }
      setActiveSectionId(currentId);
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const handlePrintLegalCopy = () => {
    setPrintNoteVisible(true);
    toast.success('Opening print dialog for Terms & Conditions');
    window.print();
  };

  const premisesAddress = `${branch?.address || 'M-14, Greater Kailash Part II'}, ${
    branch?.cityStatePin || 'New Delhi, Delhi 110048'
  }`;

  return (
    <PageTransition>
      <div>
        {/* Breadcrumb Strip */}
        <div className="bg-stone-surface border-b border-border-architectural print:hidden">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">Terms &amp; Conditions</span>
            </nav>
          </div>
        </div>

        {/* Clean Legal Header + Amber Rx Compliance Notice */}
        <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pt-8 sm:pt-12 pb-8 sm:pb-10 border-b border-border-architectural">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="min-w-0">
              {/* Metadata Badges */}
              <CardReveal immediate y={18} duration={1.05}>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-stone-surface border border-border-architectural font-label text-label-sm text-ink-charcoal tabular-nums">
                    Effective: Jan 1, 2026
                  </span>
                  <span className="px-3 py-1 rounded-full bg-stone-surface border border-border-architectural font-label text-label-sm text-ink-charcoal tabular-nums">
                    Last Updated: Dec 2026
                  </span>
                  <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm font-semibold tabular-nums">
                    Version 2.4
                  </span>
                </div>
              </CardReveal>

              <CropTextReveal
                as="h1"
                immediate
                delay={0.08}
                text="Terms & Conditions"
                accentPhrase="Conditions"
                accentClassName="text-primary"
                className="font-display text-[32px] sm:text-[42px] md:text-[46px] lg:text-[52px] 2xl:text-[58px] leading-[1.16] font-extrabold tracking-[-0.025em] text-ink-charcoal"
              />
            </div>

            {/* Print / Save Legal Copy Button */}
            <CardReveal
              immediate
              delay={0.16}
              y={20}
              duration={1.1}
              className="flex flex-col items-start lg:items-end gap-1.5 shrink-0 print:hidden"
            >
              <button
                type="button"
                onClick={handlePrintLegalCopy}
                className="adm-press inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-card-surface border border-border-architectural hover:border-primary/45 font-label text-label-md font-semibold text-ink-charcoal hover:bg-stone-surface cursor-pointer"
              >
                <Printer size={16} className="text-primary shrink-0" aria-hidden="true" />
                <span>Print / Save Legal Copy</span>
              </button>
              {printNoteVisible && (
                <span role="status" className="font-label text-label-sm text-primary">
                  Tip: Choose “Save as PDF” in your browser print dialog for an offline copy.
                </span>
              )}
            </CardReveal>
          </div>

          {/* Amber Rx Compliance Notice */}
          <CardReveal immediate delay={0.2} y={32} duration={1.4}>
          <div className="cb-bento-card bg-amber-tint border border-amber-turmeric/40 hover:border-amber-turmeric/70 rounded-xl p-5 sm:p-6 flex items-start gap-3.5">
            <Gavel
              size={20}
              className="text-amber-turmeric shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="font-body text-[15px] sm:text-body-md text-on-amber-tint leading-relaxed">
              <strong className="font-semibold">Important:</strong> Website stock listings are
              informational. Schedule H and Schedule H1 medicines require a valid registered
              medical practitioner&apos;s prescription at the time of physical dispensing or local
              dispatch.
            </p>
          </div>
          </CardReveal>
        </section>

        {/* 2-Column Editorial Reading Layout (Sticky Left TOC + 720px Crisp Geist Prose) */}
        <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-10 sm:py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
            {/* Sticky Left TOC */}
            <LegalTocSidebar
              sections={TERMS_SECTIONS}
              activeId={activeSectionId}
              onSelectSection={setActiveSectionId}
              ariaLabel="Terms and Conditions Sections"
              relatedLink={{ to: PUBLIC_ROUTES.PRIVACY_POLICY, label: 'Privacy Policy' }}
            />

            {/* Right Editorial Prose Column */}
            <article className="flex-1 w-full max-w-[720px] 2xl:max-w-[780px] min-w-0">
              <ScrollStaggerGroup
                selector=".terms-section"
                y={40}
                duration={1.35}
                stagger={0.08}
                className="flex flex-col gap-8 sm:gap-10"
              >
                <section
                  id="term-01"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    01. Acceptance of Terms
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    By accessing the Medora Apothecary &amp; Retail Pharmacy digital catalog or
                    submitting a prescription inquiry, you agree to these Terms &amp; Conditions
                    and our{' '}
                    <Link
                      to={PUBLIC_ROUTES.PRIVACY_POLICY}
                      className="text-primary font-medium hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    . Dispensing is conducted exclusively from our licensed premises at{' '}
                    {premisesAddress} under Form 20 and Form 21 authorizations.
                  </p>
                </section>

                <section
                  id="term-02"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    02. Informational Stock &amp; Pricing
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    Displayed MRP prices and shelf stock indicators reflect periodic inventory
                    syncs and are provided for informational convenience. Final billing always
                    follows the printed Maximum Retail Price (MRP) on the physical batch dispensed,
                    inclusive of applicable GST.
                  </p>
                </section>

                <section
                  id="term-03"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    03. Prescription Verification Rules
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    Schedule H, Schedule H1, and Schedule X formulations cannot be reserved or
                    dispensed without an original or legible digital prescription signed by a
                    registered medical practitioner. Our duty pharmacist reserves the right to
                    decline expired, altered, or incomplete prescriptions.
                  </p>
                </section>

                {/* 04. Return & Exchange Policy + Compact Return Policy Matrix Table */}
                <section
                  id="term-04"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    04. Return &amp; Exchange Policy
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72] mb-5">
                    To protect batch integrity for every patient, returns are accepted strictly
                    according to the category matrix below with the original printed GST invoice:
                  </p>

                  <ReturnPolicyMatrix />
                </section>

                <section
                  id="term-05"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    05. Cold-Chain Product Non-Returnability
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    Temperature-sensitive insulins, vaccines, and biologics stored between 2°C and
                    8°C lose verifiable thermal custody once they leave our pharmacy counter or
                    insulated courier pouch. Accordingly, cold-chain products are strictly
                    non-returnable and non-exchangeable unless damaged prior to customer handover.
                  </p>
                </section>

                <section
                  id="term-06"
                  className="terms-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
                >
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    06. Medical Disclaimer
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    Pharmacist counseling provided at Medora covers medicine composition, storage,
                    and administration instructions. It does not substitute for clinical diagnosis
                    or emergency medical care from a licensed physician.
                  </p>
                </section>

                <section id="term-07" className="terms-section scroll-mt-28">
                  <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                    07. Governing Law &amp; Jurisdiction
                  </h2>
                  <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                    These Terms &amp; Conditions are governed by the laws of India, including the
                    Drugs and Cosmetics Act, 1940 and the Pharmacy Act, 1948. Any disputes arising
                    from pharmacy transactions shall be subject to the exclusive jurisdiction of
                    the competent courts in New Delhi.
                  </p>

                  {/* Statutory Cross-Links Strip */}
                  <div className="cb-bento-card print:hidden mt-8 bg-stone-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                        Statutory Licence Verification
                      </span>
                      <span className="font-body text-body-sm text-muted-slate tabular-nums">
                        Form 20: {branch?.licenceNo || 'DL-ND/20/2026/048192'} · Form 21:{' '}
                        {branch?.licenceForm21 || 'DL-ND/21/2026/048193'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0 font-label text-label-sm">
                      <Link
                        to={PUBLIC_ROUTES.LICENCES}
                        className="px-3.5 py-2 rounded-lg bg-card-surface border border-border-architectural font-semibold text-ink-charcoal hover:bg-page-canvas transition-colors"
                      >
                        Inspect Licences
                      </Link>
                      <Link
                        to={PUBLIC_ROUTES.CONTACT}
                        className="px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-semibold transition-colors"
                      >
                        Contact Desk
                      </Link>
                    </div>
                  </div>
                </section>
              </ScrollStaggerGroup>
            </article>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
