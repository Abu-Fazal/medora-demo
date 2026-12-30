import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function MedicinesPage() {
  const medicines = useServiceData([ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING], () =>
    medicineService.listPublicMedicines()
  );
  const counts = medicineService.getFacetCounts();

  return (
    <PhaseShellCard
      eyebrow="Live Stock & Salt Catalog"
      title="Medicine & Live Stock Listing"
      description="Powered by the inverted-index search engine and set-based multi-facet filter engine with public field guard active."
      metrics={[
        { label: 'Public SKUs', value: medicines.length },
        { label: 'In Stock', value: counts.stockStatus?.in_stock || 0 },
        { label: 'Cold Chain', value: counts.storageType?.cold || 0 }
      ]}
      actions={[
        { label: 'Inspect Augmentin 625 Duo', to: '/medicines/med_augmentin_625', variant: 'accent' },
        { label: 'Back to Home', to: PUBLIC_ROUTES.HOME, variant: 'secondary' }
      ]}
    />
  );
}
