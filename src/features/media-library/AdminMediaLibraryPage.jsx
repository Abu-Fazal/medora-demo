import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { formatBytes } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { mediaService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminMediaLibraryPage() {
  const usage = useServiceData([ENTITIES.MEDIA], () => mediaService.getStorageUsage());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Asset & Document Index"
      title="Media Library"
      description="Indexed medicine photos, pharmacist portraits, storefront gallery, PDF licences, and manufacturer price lists."
      metrics={[
        { label: 'Indexed Assets', value: usage.assetCount },
        { label: 'Total Asset Size', value: formatBytes(usage.totalBytes) }
      ]}
      actions={[{ label: 'Back to Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }]}
    />
  );
}
