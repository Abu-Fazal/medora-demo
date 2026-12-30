import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pharmacistService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function PharmacistPage() {
  const staff = useServiceData([ENTITIES.PHARMACISTS], () => pharmacistService.listPublic());
  const onDutyCount = staff.filter((p) => p.onDutyNow).length;

  return (
    <PhaseShellCard
      eyebrow="Delhi State Pharmacy Council Registered"
      title="Meet Our Registered Pharmacists"
      description="Every prescription at Medora is verified for dosage and drug interactions by a state-registered pharmacist on duty."
      metrics={[
        { label: 'Registered Pharmacists', value: staff.length },
        { label: 'On Duty Right Now', value: onDutyCount }
      ]}
      actions={[
        { label: 'Request Rx Review', to: PUBLIC_ROUTES.CONTACT, variant: 'accent' },
        { label: 'View Store Location', to: PUBLIC_ROUTES.LOCATION, variant: 'secondary' }
      ]}
    />
  );
}
