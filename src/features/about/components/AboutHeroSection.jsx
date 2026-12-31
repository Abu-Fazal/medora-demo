import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import {
  CardReveal,
  ClipMediaReveal,
  CropTextReveal,
  CubertoButton
} from '../../../shared/animations';

export default function AboutHeroSection({ branch }) {
  const handleScrollToStandards = () => {
    const el = document.getElementById('standards');
    if (!el) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -84 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const mainPhoto = branch?.photos?.[1]?.url || '/images/home-counter.png';
  const estYear = branch?.establishedYear || 2011;

  return (
    <section
      id="about-hero"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 sm:py-12 lg:py-16 2xl:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 2xl:gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 flex flex-col items-start gap-5 sm:gap-6 min-w-0">
          <CardReveal immediate delay={0} y={18} duration={1.1}>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm sm:text-label-md">
              <span>Our Heritage · Greater Kailash, New Delhi</span>
            </span>
          </CardReveal>

          <CropTextReveal
            as="h1"
            variant="heading"
            immediate
            delay={0.05}
            text="Built on neighborhood trust, backed by clinical rigor."
            accentPhrase="clinical rigor."
            accentClassName="text-primary"
            className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] min-[2400px]:text-[64px] leading-[1.16] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words"
          />

          <CropTextReveal
            as="p"
            variant="paragraph"
            immediate
            delay={0.22}
            text={`Since ${estYear}, ${branch?.name || 'Medora Apothecary'} has operated as a licensed, pharmacist-led dispensary in South Delhi, combining personal care with computerized batch traceability, automated cold-chain monitoring, and direct authorized-distributor sourcing.`}
            className="font-body text-[15px] sm:text-body-lg 2xl:text-[18px] leading-[1.6] text-muted-slate max-w-[60ch]"
          />

          <CardReveal
            immediate
            delay={0.36}
            y={32}
            duration={1.4}
            className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto"
          >
            <CubertoButton
              type="button"
              variant="forest"
              onClick={handleScrollToStandards}
              trailingIcon={<ArrowDown size={16} aria-hidden="true" />}
              className="w-full sm:w-auto px-5 py-2.5 text-label-lg"
            >
              Inspect Quality Standards
            </CubertoButton>
            <CubertoButton
              as={Link}
              to={PUBLIC_ROUTES.MEDICINES}
              variant="secondary"
              className="w-full sm:w-auto px-5 py-2.5 text-label-lg"
            >
              Browse Live Catalog
            </CubertoButton>
          </CardReveal>
        </div>

        {/* Right Architectural Photography Collage */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch min-w-0">
          <ClipMediaReveal
            src={mainPhoto}
            fallbackSrc="/images/home-counter.png"
            alt="Medora Apothecary main dispensary counter in Greater Kailash"
            immediate
            delay={0.12}
            parallaxSpeed={6}
            loading="eager"
            fetchPriority="high"
            data-cursor="DISPENSARY"
            className="sm:col-span-8 bg-card-surface border border-border-architectural hover:border-primary/50 rounded-xl flex flex-col"
            mediaClassName="h-[240px] sm:h-[340px] lg:h-[360px] 2xl:h-[400px]"
          >
            <div className="px-4 py-2.5 bg-stone-surface border-t border-border-architectural flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-ink-charcoal">
                {branch?.shortName || 'GK-II Main Dispensary'}
              </span>
              <span className="font-label text-label-sm text-primary tabular-nums shrink-0">
                Est. {estYear}
              </span>
            </div>
          </ClipMediaReveal>

          <div className="sm:col-span-4 flex flex-col gap-4">
            <ClipMediaReveal
              src="/images/barcode-scan.png"
              fallbackSrc="/images/home-counter.png"
              alt="Pharmacist verifying medicine batch barcodes at sorting counter"
              immediate
              delay={0.26}
              parallaxSpeed={5}
              loading="eager"
              data-cursor="AUDIT"
              className="flex-1 bg-card-surface border border-border-architectural hover:border-primary/50 rounded-xl flex flex-col"
              mediaClassName="h-[190px] sm:h-full sm:min-h-[220px]"
            />

            <CardReveal immediate delay={0.42} y={36} duration={1.4}>
              <div className="cb-bento-card bg-forest-pine text-on-forest-pine rounded-xl p-4 border border-border-architectural hover:border-primary flex flex-col gap-1">
                <span className="font-label text-label-sm text-primary-tint">Daily Protocol</span>
                <p className="font-display text-headline-sm text-on-forest-pine leading-snug">
                  100% Barcode Batch Audit
                </p>
              </div>
            </CardReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
