import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminStoreProfilePage() {
  const branches = useServiceData([ENTITIES.BRANCHES], () => storeService.listBranches());
  const active = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Multi-Branch Store Profile"
      title="Store Profile & Location"
      description={`Active branch: ${active?.shortName || 'Greater Kailash II'} (${active?.licenceNo || ''}).`}
      metrics={[
        { label: 'Configured Branches', value: branches.length },
        { label: 'Public Status', value: active?.isOpenPublic !== false ? 'Open' : 'Paused' }
      ]}
      actions={[
        { label: 'Preview /location', to: PUBLIC_ROUTES.LOCATION, variant: 'primary' },
        { label: 'Back to Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }
      ]}
    />
  );
}
