import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { inventoryService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminInventoryPage() {
  const counts = useServiceData([ENTITIES.BATCHES], () => inventoryService.getSummaryCounts());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="FEFO Batch Inventory"
      title="Live Stock & Batch Inventory"
      description="First Expired, First Out (FEFO) batch tracking, qty steppers, weekly audit compliance, and CSV bulk import."
      metrics={[
        { label: 'Total Batches', value: counts.total },
        { label: 'Low Stock', value: counts.lowStock },
        { label: 'Expiring <= 30 Days', value: counts.expiring30 },
        { label: 'Out of Stock', value: counts.outOfStock }
      ]}
      actions={[
        { label: 'Manage Medicines', to: ADMIN_ROUTES.MEDICINES, variant: 'primary' },
        { label: 'Pricing Ledger', to: ADMIN_ROUTES.PRICING, variant: 'secondary' }
      ]}
    />
  );
}
