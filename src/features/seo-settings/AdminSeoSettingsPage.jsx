import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { seoService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminSeoSettingsPage() {
  const seo = useServiceData([ENTITIES.SEO], () => seoService.getState());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Search Metadata & Sitemap"
      title="SEO Settings"
      description="Route-level title/meta descriptions, Open Graph preview, and dynamic sitemap.xml generation."
      metrics={[
        { label: 'Configured Routes', value: seo.routes?.length || 0 },
        { label: 'Auto Sitemap', value: seo.sitemapAutoUpdate ? 'Enabled' : 'Paused' }
      ]}
      actions={[{ label: 'Back to Dashboard', to: ADMIN_ROUTES.DASHBOARD, variant: 'secondary' }]}
    />
  );
}
