import { ENTITIES } from '../../core/config/constants';
import { formatDateDDMMMYYYY } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  licenceService,
  medicineService,
  pharmacistService,
  storeService
} from '../../services';
import { PageTransition } from '../../shared/animations';
import HeroSection from './components/HeroSection';
import ComplianceTickerSection from './components/ComplianceTickerSection';
import CategoryBentoSection from './components/CategoryBentoSection';
import FeaturedStockSection from './components/FeaturedStockSection';
import TrustPharmacistSection from './components/TrustPharmacistSection';
import RxCtaBannerSection from './components/RxCtaBannerSection';

const HOME_COPY = {
  hero: {
    eyebrow: 'Verified Licensed Retail Pharmacy, Est. 2011',
    heading: 'Precision medicines, real pharmacists, zero guesswork.',
    subheading:
      'Every strip, vial, and cold-chain biologic is batch-tracked from authorized distributors and dispensed by a registered M.Pharm clinician in Greater Kailash, New Delhi.',
    ctaLabel: 'Search Stock'
  },
  categories: {
    heading: 'Shop by Health Category',
    subheading: 'Browse clinically organized aisles with live counter inventory.'
  },
  featuredStock: {
    heading: 'Live Featured Stock',
    subheading: 'Updated Today at 10:30 AM from counter inventory'
  },
  trustPharmacist: {
    heading: 'Why Patients Trust Medora',
    subheading:
      'Transparent statutory licensing paired with direct access to our registered clinical pharmacist.'
  },
  rxBanner: {
    heading: 'Need a medicine urgently or checking rare stock?',
    subheading:
      'Share your prescription or salt name directly with our counter team for immediate batch confirmation and 45-minute South Delhi dispatch.'
  }
};

const DEFAULT_HERO_BANNER = {
  title: 'Main Counter Hero',
  imageUrl: '/images/home-counter.png'
};

export default function HomePage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const settings = useServiceData([ENTITIES.SETTINGS], () => storeService.getSettings());
  const categories = useServiceData([ENTITIES.CATEGORIES, ENTITIES.MEDICINES], () =>
    medicineService.listCategories({ publicOnly: true })
  );
  const medicines = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.SETTINGS],
    () => medicineService.listPublicMedicines()
  );
  const licences = useServiceData([ENTITIES.LICENCES], () => licenceService.listPublic());
  const licenceSummary = useServiceData([ENTITIES.LICENCES], () => licenceService.getSummary());
  const primaryPharmacist = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.getPrimaryPharmacist()
  );

  const verifiedDateLabel = formatDateDDMMMYYYY(settings?.weeklyLastUpdated || '2026-12-28');
  const featuredStockCopy = {
    heading: HOME_COPY.featuredStock.heading,
    subheading: `Counter stock verified ${verifiedDateLabel} · ${branch?.shortName || 'Greater Kailash II (Main)'}`
  };

  return (
    <PageTransition>
      <div>
        <HeroSection
          copy={HOME_COPY.hero}
          branch={branch}
          primaryPharmacist={primaryPharmacist}
          activeBanner={DEFAULT_HERO_BANNER}
        />
        <ComplianceTickerSection branch={branch} licenceSummary={licenceSummary} />
        <CategoryBentoSection copy={HOME_COPY.categories} categories={categories} />
        <FeaturedStockSection copy={featuredStockCopy} medicines={medicines} />
        <TrustPharmacistSection
          copy={HOME_COPY.trustPharmacist}
          branch={branch}
          licences={licences}
          primaryPharmacist={primaryPharmacist}
        />
        <RxCtaBannerSection copy={HOME_COPY.rxBanner} branch={branch} />
      </div>
    </PageTransition>
  );
}
