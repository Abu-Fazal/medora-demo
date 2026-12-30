import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { MagneticButton, ParallaxFrame, TextMaskReveal } from '../../../shared/animations';
import { Button } from '../../../shared/ui';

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
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm sm:text-label-md">
            <span>Our Heritage · Greater Kailash, New Delhi</span>
          </span>

          <TextMaskReveal immediate>
            <h1 className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] min-[2400px]:text-[64px] leading-[1.18] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words">
              Built on neighborhood trust, backed by clinical rigor.
            </h1>
          </TextMaskReveal>

          <p className="font-body text-[15px] sm:text-body-lg 2xl:text-[18px] leading-[1.58] text-muted-slate max-w-[60ch]">
            Since {estYear}, {branch?.name || 'Medora Apothecary'} has operated as a licensed,
            pharmacist-led dispensary in South Delhi, combining personal care with computerized
            batch traceability, automated cold-chain monitoring, and direct authorized-distributor
            sourcing.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto">
            <MagneticButton
              type="button"
              onClick={handleScrollToStandards}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-forest-pine hover:bg-forest-pine-hover text-on-forest-pine font-label text-label-lg transition-colors duration-state-change cursor-pointer border-0"
            >
              <span>Inspect Quality Standards</span>
              <ArrowDown size={16} aria-hidden="true" />
            </MagneticButton>
            <Button
              as={Link}
              to={PUBLIC_ROUTES.MEDICINES}
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Browse Live Catalog
            </Button>
          </div>
        </div>

        {/* Right Architectural Photography Collage */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch min-w-0">
          <div
            className="sm:col-span-8 bg-card-surface border border-border-architectural rounded-xl overflow-hidden flex flex-col"
            data-cursor="DISPENSARY"
          >
            <ParallaxFrame
              src={mainPhoto}
              fallbackSrc="/images/home-counter.png"
              alt="Medora Apothecary main dispensary counter in Greater Kailash"
              speed={8}
              loading="eager"
              className="w-full h-[240px] sm:h-[340px] lg:h-[360px] 2xl:h-[400px]"
            />
            <div className="px-4 py-2.5 bg-stone-surface border-t border-border-architectural flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-ink-charcoal">
                {branch?.shortName || 'GK-II Main Dispensary'}
              </span>
              <span className="font-label text-label-sm text-primary tabular-nums shrink-0">
                Est. {estYear}
              </span>
            </div>
          </div>

          <div className="sm:col-span-4 flex flex-col gap-4">
            <div
              className="flex-1 bg-card-surface border border-border-architectural rounded-xl overflow-hidden flex flex-col"
              data-cursor="AUDIT"
            >
              <ParallaxFrame
                src="/images/barcode-scan.png"
                fallbackSrc="/images/home-counter.png"
                alt="Pharmacist verifying medicine batch barcodes at sorting counter"
                speed={6}
                loading="eager"
                className="w-full h-[190px] sm:h-full sm:min-h-[220px]"
              />
            </div>

            <div className="bg-forest-pine text-on-forest-pine rounded-xl p-4 border border-border-architectural flex flex-col gap-1">
              <span className="font-label text-label-sm text-primary-tint">Daily Protocol</span>
              <p className="font-display text-headline-sm text-on-forest-pine leading-snug">
                100% Barcode Batch Audit
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
