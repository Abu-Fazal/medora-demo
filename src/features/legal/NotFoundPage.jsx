import { PUBLIC_ROUTES } from '../../core/config/routes';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function NotFoundPage() {
  return (
    <PhaseShellCard
      eyebrow="HTTP 404 | Route Not Found"
      title="Looks like this page is out of stock."
      description="The link may have expired, moved, or been typed incorrectly. Jump back to our live medicine catalog or home page."
      actions={[
        { label: 'Go to Home', to: PUBLIC_ROUTES.HOME, variant: 'accent' },
        { label: 'Browse Medicines', to: PUBLIC_ROUTES.MEDICINES, variant: 'primary' },
        { label: 'Store Location', to: PUBLIC_ROUTES.LOCATION, variant: 'secondary' }
      ]}
    />
  );
}
