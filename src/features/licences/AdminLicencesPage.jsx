import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { licenceService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminLicencesPage() {
  const summary = useServiceData([ENTITIES.LICENCES], () => licenceService.getSummary());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Drug Licence & Compliance Vault"
      title="Drug Licences & Statutory Certificates"
      description="Form 20, Form 21 cold-chain, Form 20B/21B wholesale, and GSTIN/FSSAI registry synced with /licences."
      metrics={[
        { label: 'Total Certificates', value: summary.total },
        { label: 'Valid Active', value: summary.validCount },
        { label: 'Renewal Alerts', value: summary.renewingSoon.length }
      ]}
      actions={[
        { label: 'View Public /licences', to: PUBLIC_ROUTES.LICENCES, variant: 'primary' },
        { label: 'Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }
      ]}
    />
  );
}
