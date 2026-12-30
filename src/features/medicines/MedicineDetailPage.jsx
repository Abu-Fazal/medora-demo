import { useParams } from 'react-router-dom';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { formatINR } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const med = useServiceData([ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING], () =>
    medicineService.getPublicMedicineView(id)
  );
  const substitutes = medicineService.getSubstitutes(id);

  if (!med) {
    return (
      <PhaseShellCard
        eyebrow="Medicine Lookup"
        title="Medicine record not found"
        description="The requested SKU is unavailable or hidden from the public catalog."
        actions={[{ label: 'Browse All Medicines', to: PUBLIC_ROUTES.MEDICINES, variant: 'accent' }]}
      />
    );
  }

  return (
    <PhaseShellCard
      eyebrow={`Schedule ${med.schedule} | ${med.storageType === 'COLD' ? 'Cold Chain 2C-8C' : 'Room Temp'}`}
      title={med.name}
      description={`${med.genericName} by ${med.manufacturer}. ${med.overview}`}
      metrics={[
        { label: 'MRP', value: formatINR(med.mrp) },
        { label: 'Availability', value: med.stockStatus.replace(/_/g, ' ') },
        { label: 'Same-Salt Substitutes', value: substitutes.length }
      ]}
      actions={[
        { label: 'Back to Catalog', to: PUBLIC_ROUTES.MEDICINES, variant: 'secondary' },
        { label: 'Ask Pharmacist', to: PUBLIC_ROUTES.PHARMACIST, variant: 'primary' }
      ]}
    />
  );
}
