import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { qrService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminQrStudioPage() {
  const analytics = useServiceData([ENTITIES.QR_CODES], () => qrService.getAnalyticsSummary());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Counter QR Code Studio"
      title="Branded Counter QR & Print Posters"
      description="Live QR configuration, PNG/SVG export, A4/A5 counter standee printing, and 14-day scan analytics."
      metrics={[
        { label: 'Total Scans', value: analytics.totalScans },
        { label: 'This Week', value: analytics.thisWeek },
        { label: 'Active Prints', value: analytics.activePrints }
      ]}
      actions={[{ label: 'Back to Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }]}
    />
  );
}
