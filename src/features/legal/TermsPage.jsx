import { PUBLIC_ROUTES } from '../../core/config/routes';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function TermsPage() {
  return (
    <PhaseShellCard
      eyebrow="Effective Jan 1, 2026 | Version 2.4"
      title="Terms & Conditions"
      description="Informational stock listings, mandatory Schedule H/H1 prescription rules, 7-day room-temp return matrix, and cold-chain non-returnability policy."
      actions={[
        { label: 'View Privacy Policy', to: PUBLIC_ROUTES.PRIVACY_POLICY, variant: 'secondary' },
        { label: 'Return Home', to: PUBLIC_ROUTES.HOME, variant: 'primary' }
      ]}
    />
  );
}
