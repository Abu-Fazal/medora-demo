import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function ContactPage() {
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  return (
    <PhaseShellCard
      eyebrow="Direct Pharmacist & Order Desk"
      title="Talk to our pharmacy desk."
      description={`Reach ${branch?.shortName || 'Greater Kailash II'} for live batch checks, refills, or cold-chain queries.`}
      metrics={[
        { label: 'Emergency Phone', value: branch?.phone || '+91 11 4082 9100' },
        { label: 'WhatsApp Rx Desk', value: branch?.whatsapp || '+91 98110 42910' }
      ]}
      actions={[
        { label: 'View Store Map & Hours', to: PUBLIC_ROUTES.LOCATION, variant: 'primary' },
        { label: 'Browse Medicines', to: PUBLIC_ROUTES.MEDICINES, variant: 'secondary' }
      ]}
    />
  );
}
