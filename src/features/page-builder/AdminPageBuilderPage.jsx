import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { cmsService } from '../../services';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function AdminPageBuilderPage() {
  const cms = useServiceData([ENTITIES.CMS_PAGES], () => cmsService.getState());

  return (
    <PhaseShellCard
      container={false}
      eyebrow="Bilingual EN / HI Page Builder"
      title="Homepage Sections, Banners & Announcements"
      description="Manage bilingual homepage copy, section visibility/ordering, scheduled banners, and draft/publish state."
      metrics={[
        { label: 'Home Sections', value: cms.sections?.length || 0 },
        { label: 'Active Language', value: (cms.activeLanguage || 'en').toUpperCase() },
        { label: 'Publish Status', value: cms.publishStatus || 'PUBLISHED' }
      ]}
      actions={[
        { label: 'Preview Public Home', to: PUBLIC_ROUTES.HOME, variant: 'primary' },
        { label: 'SEO Settings', to: ADMIN_ROUTES.SEO, variant: 'secondary' }
      ]}
    />
  );
}
