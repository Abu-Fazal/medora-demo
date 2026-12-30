import { ENTITIES } from '../../core/config/constants';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  cmsService,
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

export default function HomePage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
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
  const cms = useServiceData([ENTITIES.CMS_PAGES], () => cmsService.getState());

  const activeLang = cms?.activeLanguage || 'en';
  const orderedSections = [...(cms?.sections || [])]
    .filter((s) => s.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const activeBanner =
    (cms?.banners || []).find((b) => b.status === 'ACTIVE') || (cms?.banners || [])[0];

  const renderSection = (section) => {
    const copy = section.content?.[activeLang] || section.content?.en || {};
    switch (section.sectionId) {
      case 'sec_hero':
        return (
          <HeroSection
            key={section.sectionId}
            copy={copy}
            branch={branch}
            primaryPharmacist={primaryPharmacist}
            activeBanner={activeBanner}
          />
        );
      case 'sec_compliance':
        return (
          <ComplianceTickerSection
            key={section.sectionId}
            branch={branch}
            licenceSummary={licenceSummary}
          />
        );
      case 'sec_categories':
        return (
          <CategoryBentoSection
            key={section.sectionId}
            copy={copy}
            categories={categories}
          />
        );
      case 'sec_featured_stock':
        return (
          <FeaturedStockSection
            key={section.sectionId}
            copy={copy}
            medicines={medicines}
          />
        );
      case 'sec_trust_pharmacist':
        return (
          <TrustPharmacistSection
            key={section.sectionId}
            copy={copy}
            branch={branch}
            licences={licences}
            primaryPharmacist={primaryPharmacist}
          />
        );
      case 'sec_rx_banner':
        return <RxCtaBannerSection key={section.sectionId} copy={copy} branch={branch} />;
      default:
        return null;
    }
  };

  return (
    <PageTransition>
      <div>{orderedSections.map(renderSection)}</div>
    </PageTransition>
  );
}
