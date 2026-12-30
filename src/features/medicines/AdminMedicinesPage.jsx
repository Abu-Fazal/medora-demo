import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminMedicinesPage() {
  const meds = useServiceData([ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING], () =>
    medicineService.listAdminMedicines()
  );
  const categories = useServiceData([ENTITIES.CATEGORIES], () => medicineService.listCategories());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Catalog & Categories"
      title="Medicine Catalog Management"
      description="All Medicines & Categories CRUD backed by inverted-index search and multi-facet filtering."
      metrics={[
        { label: 'Total SKUs', value: meds.length },
        { label: 'Categories', value: categories.length }
      ]}
      actions={[
        { label: 'Open Inventory / Stock', to: ADMIN_ROUTES.INVENTORY, variant: 'primary' },
        { label: 'Open Pricing', to: ADMIN_ROUTES.PRICING, variant: 'secondary' }
      ]}
    />
  );
}
