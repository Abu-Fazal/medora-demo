import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CircleCheck, Printer, ShieldCheck } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pharmacistService, storeService } from '../../services';
import { CardReveal, CropTextReveal, PageTransition, ScrollStaggerGroup } from '../../shared/animations';
import LegalTocSidebar from './components/LegalTocSidebar';
import GrievanceOfficerCard from './components/GrievanceOfficerCard';

const POLICY_SECTIONS = [
  { id: 'sec-01', label: '01. Information We Collect' },
  { id: 'sec-02', label: '02. Prescription Confidentiality' },
  { id: 'sec-03', label: '03. How We Use Data' },
  { id: 'sec-04', label: '04. Cookies & Analytics' },
  { id: 'sec-05', label: '05. Data Security & Retention' },
  { id: 'sec-06', label: '06. Your Rights' },
  { id: 'sec-07', label: '07. Grievance Officer' }
];

const SUMMARY_POINTS = [
  {
    title: 'Prescriptions stay clinical:',
    body: 'Uploaded prescriptions are reviewed only by our registered pharmacists for Schedule H/H1 verification and statutory Drugs & Cosmetics Act logging.'
  },
  {
    title: 'Zero data brokering:',
    body: 'Medora never sells, rents, or shares patient names, phone numbers, or medication history with third-party advertisers or insurance aggregators.'
  },
  {
    title: 'Full deletion control:',
    body: 'Aside from statutory GST and Form 20/21 dispensing registers, you may request deletion of inquiry records at any time.'
  }
];

export default function PrivacyPolicyPage() {
  const { branch, chiefPharmacist } = useServiceData(
    [ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.PHARMACISTS],
    () => ({
      branch: storeService.getActiveBranch(),
      chiefPharmacist: pharmacistService.getPrimaryPharmacist()
    })
  );

  const [activeSectionId, setActiveSectionId] = useState('sec-01');
  const [printNoteVisible, setPrintNoteVisible] = useState(false);

  useEffect(() => {
    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSectionId(POLICY_SECTIONS[POLICY_SECTIONS.length - 1].id);
        return;
      }

      let currentId = POLICY_SECTIONS[0].id;
      for (const sec of POLICY_SECTIONS) {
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
    toast.success('Opening print dialog for offline legal copy');
    window.print();
  };

  const primaryArea = branch?.shortName?.replace(/\s*\(Main\)/i, '') || 'Greater Kailash Part II';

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
              <span className="text-ink-charcoal font-medium">Privacy Policy</span>
            </nav>
          </div>
        </div>

        {/* Clean Legal Header + Plain-English Summary */}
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
                text="Privacy Policy"
                accentPhrase="Policy"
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
                <span
                  role="status"
                  className="font-label text-label-sm text-primary"
                >
                  Tip: Choose “Save as PDF” in your browser print dialog for an offline copy.
                </span>
              )}
            </CardReveal>
          </div>

          {/* Emerald Plain-English Summary Box */}
          <CardReveal immediate delay={0.2} y={32} duration={1.4}>
          <div className="cb-bento-card bg-primary-tint border border-primary/30 hover:border-primary/55 rounded-xl p-5 sm:p-6 lg:p-8">
            <div className="flex items-center gap-2.5 mb-4">
              <ShieldCheck size={22} className="text-primary shrink-0" aria-hidden="true" />
              <h2 className="font-display text-[20px] sm:text-headline-md text-on-primary-tint">
                Plain-English Summary
              </h2>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 font-body text-body-sm text-on-primary-tint leading-relaxed">
              {SUMMARY_POINTS.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <CircleCheck
                    size={18}
                    className="text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-on-primary-tint">{item.title}</strong>{' '}
                    {item.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          </CardReveal>
        </section>

        {/* 2-Column Editorial Reading Layout (Sticky Left TOC + 720px Crisp Geist Prose) */}
        <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-10 sm:py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
            {/* Sticky Left TOC */}
            <LegalTocSidebar
              sections={POLICY_SECTIONS}
              activeId={activeSectionId}
              onSelectSection={setActiveSectionId}
              ariaLabel="Privacy Policy Sections"
              relatedLink={{ to: PUBLIC_ROUTES.TERMS, label: 'Terms & Conditions' }}
            />

            {/* Right Editorial Prose Column */}
            <article className="flex-1 w-full max-w-[720px] 2xl:max-w-[780px] min-w-0">
              <ScrollStaggerGroup
                selector=".policy-section"
                y={40}
                duration={1.35}
                stagger={0.08}
                className="flex flex-col gap-8 sm:gap-10"
              >
              <section
                id="sec-01"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  01. Information We Collect
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  When you inquire about medicine availability, submit a prescription refill
                  request, or visit our {primaryArea} counter, Medora Apothecary &amp; Retail
                  Pharmacy collects only the information necessary to dispense medicines safely:
                  your full name, contact phone number or email address, delivery neighborhood (if
                  applicable), and any prescription image or medicine name you choose to share.
                </p>
              </section>

              <section
                id="sec-02"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  02. Prescription Confidentiality
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  All Schedule H and Schedule H1 prescriptions uploaded via our Contact Desk or
                  WhatsApp helpline are treated as sensitive personal health data under the Digital
                  Personal Data Protection Act, 2023 and the Drugs and Cosmetics Rules, 1945. Only
                  Delhi State Pharmacy Council-registered pharmacists on duty have access to
                  prescription records for dosage verification and mandatory dispensing register
                  entries.
                </p>
              </section>

              <section
                id="sec-03"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  03. How We Use Data
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  We use your contact and prescription details strictly to: (a) verify real-time
                  shelf stock and batch expiry dates, (b) confirm dosage and drug-interaction safety
                  with you or your prescribing physician, (c) issue compliant GST tax invoices, and
                  (d) coordinate cold-chain or local pickup windows. We do not run automated
                  behavioral profiling or third-party ad retargeting.
                </p>
              </section>

              <section
                id="sec-04"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  04. Cookies &amp; Analytics
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  Our website uses minimal, strictly necessary session storage to preserve your
                  active catalog filters and inquiry form state. We do not deploy invasive
                  cross-site tracking cookies. Aggregate, anonymized page load metrics are reviewed
                  solely to ensure medicine search remains fast and reliable.
                </p>
              </section>

              <section
                id="sec-05"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  05. Data Security &amp; Retention
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  Digital prescription submissions are encrypted in transit (TLS 1.3) and stored on
                  access-controlled pharmacy terminals. Statutory Schedule H1 dispensing registers
                  and GST billing records are retained for the legally mandated 3-to-8 year audit
                  period under Indian law; general stock-check messages are purged every 90 days.
                </p>
              </section>

              <section
                id="sec-06"
                className="policy-section scroll-mt-28 pb-8 sm:pb-10 border-b border-border-architectural"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-3">
                  06. Your Rights
                </h2>
                <p className="font-body text-[15px] sm:text-body-md text-muted-slate leading-[1.72]">
                  You have the right to request a summary of personal contact records held by
                  Medora, correct inaccurate phone or address details, withdraw consent for
                  non-statutory refill reminders, and request erasure of non-mandatory inquiry logs
                  by emailing our Grievance Officer.
                </p>
              </section>

              {/* 07. Data Grievance Officer Card */}
              <section id="sec-07" className="policy-section scroll-mt-28">
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal mb-4">
                  07. Data Grievance Officer
                </h2>
                <GrievanceOfficerCard branch={branch} chiefPharmacist={chiefPharmacist} />
              </section>
              </ScrollStaggerGroup>
            </article>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
