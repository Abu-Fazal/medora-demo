import { Link } from 'react-router-dom';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pharmacistService, storeService } from '../../services';
import { PageTransition } from '../../shared/animations';
import AboutHeroSection from './components/AboutHeroSection';
import ImpactStatsSection from './components/ImpactStatsSection';
import StoryTimelineSection from './components/StoryTimelineSection';
import QualityStandardsSection from './components/QualityStandardsSection';
import PharmacyGallerySection from './components/PharmacyGallerySection';
import FounderQuoteSection from './components/FounderQuoteSection';

export default function AboutPage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const primaryPharmacist = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.getPrimaryPharmacist()
  );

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
              <span className="text-ink-charcoal font-medium">About Us</span>
            </nav>
          </div>
        </div>

        {/* 1. Editorial Magazine Hero + Photography Collage */}
        <AboutHeroSection branch={branch} />

        {/* 2. Impact & Heritage 4-Card Strip (AnimatedCounter) */}
        <ImpactStatsSection branch={branch} />

        {/* 3. Interactive Horizontal Timeline (2011 -> 2026) */}
        <StoryTimelineSection branch={branch} />

        {/* 4. Quality & Handling Standards (4 Accent-Border Cards) */}
        <QualityStandardsSection />

        {/* 5. Inside Our Pharmacy Asymmetric Gallery (ParallaxFrame + Lightbox) */}
        <PharmacyGallerySection branch={branch} />

        {/* 6. Founder's Ethics Pledge & Trust CTAs */}
        <FounderQuoteSection primaryPharmacist={primaryPharmacist} />
      </div>
    </PageTransition>
  );
}
