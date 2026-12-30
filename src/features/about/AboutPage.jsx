import { PUBLIC_ROUTES } from '../../core/config/routes';
import { storeService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AboutPage() {
  const branch = storeService.getActiveBranch();
  return (
    <PhaseShellCard
      eyebrow="Our Heritage, Greater Kailash, New Delhi"
      title="Built on neighborhood trust, backed by clinical rigor."
      description={branch?.description || 'Serving South Delhi households since 2011.'}
      metrics={[
        { label: 'Established', value: branch?.establishedYear || 2011 },
        { label: 'Active Branches', value: storeService.listBranches().length },
        { label: 'Cold Chain', value: '2C to 8C' }
      ]}
      actions={[
        { label: 'Verify Drug Licences', to: PUBLIC_ROUTES.LICENCES, variant: 'accent' },
        { label: 'Browse Live Catalog', to: PUBLIC_ROUTES.MEDICINES, variant: 'secondary' }
      ]}
    />
  );
}
