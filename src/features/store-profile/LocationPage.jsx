import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function LocationPage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  return (
    <PhaseShellCard
      eyebrow="Visit Our Storefront in New Delhi"
      title={branch?.shortName || 'Medora Apothecary, Greater Kailash Part II'}
      description={`${branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'}, ${branch?.cityStatePin || 'New Delhi 110048'}.`}
      metrics={[
        { label: 'Coordinates', value: branch?.coords?.display || '28.5342 N, 77.2428 E' },
        { label: 'Counter Status', value: branch?.isOpenPublic !== false ? 'Open Now' : 'Paused' }
      ]}
      actions={[
        { label: 'Contact Pharmacy Desk', to: PUBLIC_ROUTES.CONTACT, variant: 'accent' },
        { label: 'Check Live Stock', to: PUBLIC_ROUTES.MEDICINES, variant: 'secondary' }
      ]}
    />
  );
}
