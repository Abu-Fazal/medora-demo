import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pharmacistService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminPharmacistPage() {
  const staff = useServiceData([ENTITIES.PHARMACISTS], () => pharmacistService.list());
  const primary = pharmacistService.getPrimaryPharmacist();

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Pharmacist Staff & Duty Roster"
      title="Registered Pharmacists"
      description="State council registrations, on-duty toggles, primary pharmacist selection, and 7-day shift matrix."
      metrics={[
        { label: 'Registered Staff', value: staff.length },
        { label: 'Primary Displayed', value: primary?.name || 'Dr. Rajesh Verma' }
      ]}
      actions={[
        { label: 'View Public /pharmacist', to: PUBLIC_ROUTES.PHARMACIST, variant: 'primary' },
        { label: 'Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }
      ]}
    />
  );
}
