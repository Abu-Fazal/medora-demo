import { PUBLIC_ROUTES } from '../../core/config/routes';
import PhaseShellCard from '../../shared/ui/PhaseShellCard';

export default function PrivacyPolicyPage() {
  return (
    <PhaseShellCard
      eyebrow="Effective Jan 1, 2026 | Version 2.4"
      title="Privacy Policy"
      description="Prescriptions stay strictly clinical under the Drugs and Cosmetics Rules, 1945 and DPDP Act, 2023. Zero third-party data brokering."
      actions={[
        { label: 'View Terms & Conditions', to: PUBLIC_ROUTES.TERMS, variant: 'secondary' },
        { label: 'Return Home', to: PUBLIC_ROUTES.HOME, variant: 'primary' }
      ]}
    />
  );
}
