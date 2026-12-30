import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { cmsService, medicineService, pharmacistService, storeService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function HomePage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const medicines = useServiceData([ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING], () =>
    medicineService.listPublicMedicines()
  );
  const categories = useServiceData([ENTITIES.CATEGORIES], () =>
    medicineService.listCategories({ publicOnly: true })
  );
  const primaryPharmacist = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.getPrimaryPharmacist()
  );
  const cms = useServiceData([ENTITIES.CMS_PAGES], () => cmsService.getState());
  const heroCopy = cms.sections?.find((s) => s.sectionId === 'sec_hero')?.content?.[
    cms.activeLanguage || 'en'
  ];

  return (
    <PhaseShellCard
      eyebrow={heroCopy?.eyebrow || 'Verified Licensed Retail Pharmacy, Est. 2011'}
      title={heroCopy?.heading || 'Precision medicines, real pharmacists, zero guesswork.'}
      description={
        heroCopy?.subheading ||
        `${branch?.name || 'Medora Apothecary'} live catalog and services layer connected.`
      }
      metrics={[
        { label: 'Catalog SKUs Loaded', value: medicines.length },
        { label: 'Public Categories', value: categories.length },
        { label: 'Chief Pharmacist', value: primaryPharmacist?.name || 'Dr. Rajesh Verma' }
      ]}
      actions={[
        { label: 'Browse Medicines', to: PUBLIC_ROUTES.MEDICINES, variant: 'accent' },
        { label: 'Inspect Licences', to: PUBLIC_ROUTES.LICENCES, variant: 'primary' },
        { label: 'Meet Pharmacists', to: PUBLIC_ROUTES.PHARMACIST, variant: 'secondary' }
      ]}
    />
  );
}
