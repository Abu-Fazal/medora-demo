import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { inventoryService, licenceService, medicineService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminDashboardPage() {
  const meds = useServiceData([ENTITIES.MEDICINES], () => medicineService.listAdminMedicines());
  const stock = useServiceData([ENTITIES.BATCHES], () => inventoryService.getSummaryCounts());
  const licences = useServiceData([ENTITIES.LICENCES], () => licenceService.getSummary());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Medora Admin Console | Dashboard"
      title="Good afternoon, Dr. Verma"
      description="Live KPI counters connected to medicines, FEFO batch inventory, and compliance services."
      metrics={[
        { label: 'Active Seed SKUs', value: meds.length },
        { label: 'Low Stock Alerts', value: stock.lowStock },
        { label: 'Expiring <= 30 Days', value: stock.expiring30 },
        { label: 'Valid Licences', value: `${licences.validCount}/${licences.total}` }
      ]}
      actions={[
        { label: 'Manage Medicines', to: ADMIN_ROUTES.MEDICINES, variant: 'accent' },
        { label: 'Open Inventory', to: ADMIN_ROUTES.INVENTORY, variant: 'primary' },
        { label: 'QR Code Studio', to: ADMIN_ROUTES.QR_CODE, variant: 'secondary' }
      ]}
    />
  );
}
