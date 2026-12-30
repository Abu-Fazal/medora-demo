import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pricingService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminPricingPage() {
  const list = useServiceData([ENTITIES.PRICING], () => pricingService.list());
  const history = useServiceData([ENTITIES.PRICE_HISTORY], () => pricingService.getHistory());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="MRP, PTR, PTC & Audit Trail"
      title="Medicine Pricing & Price Lists"
      description="Immutable pricing diff engine tracking MRP, consumer selling price, PTR, PTC, and discount rules."
      metrics={[
        { label: 'Priced SKUs', value: list.length },
        { label: 'Audit History Entries', value: history.length }
      ]}
      actions={[
        { label: 'Open Medicines', to: ADMIN_ROUTES.MEDICINES, variant: 'primary' },
        { label: 'Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }
      ]}
    />
  );
}
