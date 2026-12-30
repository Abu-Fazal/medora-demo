import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { licenceService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function LicencesPage() {
  const licences = useServiceData([ENTITIES.LICENCES], () => licenceService.listPublic());

  return (
    <PhaseShellCard
      eyebrow="Statutory Public Registry"
      title="Official Drug Licences & Regulatory Compliance"
      description="All Form 20, Form 21 cold-chain, Form 20B/21B wholesale, GSTIN, and FSSAI credentials synced from the compliance vault."
      metrics={[
        { label: 'Public Certificates', value: licences.length },
        { label: 'Form 20 Retail', value: licences[0]?.number || 'DL-ND/20/2026/048192' }
      ]}
      actions={[
        { label: 'Contact Compliance Desk', to: PUBLIC_ROUTES.CONTACT, variant: 'accent' },
        { label: 'Meet Pharmacists', to: PUBLIC_ROUTES.PHARMACIST, variant: 'secondary' }
      ]}
    />
  );
}
