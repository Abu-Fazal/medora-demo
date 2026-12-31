import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { getTodayHoursSummary } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import { CardReveal, CropTextReveal, PageTransition } from '../../shared/animations';
import DirectContactCards from './components/DirectContactCards';
import InquiryFormCard from './components/InquiryFormCard';
import ContactInfoSidebar from './components/ContactInfoSidebar';

export default function ContactPage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  const isOpen = branch?.isOpenPublic !== false;
  const todayHoursLabel = getTodayHoursSummary(branch);

  return (
    <PageTransition>
      <div>
        {/* Breadcrumb Strip */}
        <div className="bg-stone-surface border-b border-border-architectural">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">Contact Us</span>
            </nav>
          </div>
        </div>

        {/* Editorial Header + Live Status Pill */}
        <section
          id="contact-hero"
          className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pt-8 sm:pt-12 pb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border-architectural">
            <div className="max-w-[680px] min-w-0">
              <CardReveal immediate y={20} duration={1.1}>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm mb-4">
                  <span
                    className="w-2 h-2 rounded-full bg-primary inline-block shrink-0 animate-pulse"
                    aria-hidden="true"
                  />
                  <span>Direct Pharmacist &amp; Order Desk</span>
                </span>
              </CardReveal>

              <CropTextReveal
                as="h1"
                immediate
                delay={0.08}
                text="Talk to our pharmacy desk."
                accentPhrase="pharmacy desk."
                accentClassName="text-primary"
                className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] leading-[1.18] font-extrabold tracking-[-0.025em] text-ink-charcoal mb-3 break-words"
              />

              <CropTextReveal
                as="p"
                variant="paragraph"
                immediate
                delay={0.2}
                text={`Reach a licensed dispenser in ${branch?.shortName || 'Greater Kailash Part II'} for live batch stock checks, prescription refills, or cold-chain dispatch queries.`}
                className="font-body text-[15px] sm:text-body-lg text-muted-slate leading-relaxed max-w-[58ch]"
              />
            </div>

            <CardReveal immediate delay={0.24} y={32} duration={1.4} className="shrink-0">
              <div className="cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl px-5 py-4 flex items-center gap-3.5 transition-colors duration-state-change">
                <Clock size={20} className="text-primary shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                    Avg. reply in under 15 mins during open hours
                  </span>
                  <span className="font-body text-body-sm text-muted-slate tabular-nums block mt-0.5">
                    {isOpen ? `Counter Open · ${todayHoursLabel} IST` : 'Counter Currently Paused'}
                  </span>
                </div>
              </div>
            </CardReveal>
          </div>
        </section>

        {/* 1. 3 Direct Action Cards (Emergency Phone, WhatsApp, Email) */}
        <DirectContactCards branch={branch} />

        {/* 2. Asymmetric 2-Column Main Split (60% Form / 40% Disclaimer + Hours + Motion FAQ) */}
        <section
          id="inquiry-form"
          className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-7 min-w-0">
              <InquiryFormCard branch={branch} />
            </div>
            <div className="lg:col-span-5 min-w-0">
              <ContactInfoSidebar branch={branch} />
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
