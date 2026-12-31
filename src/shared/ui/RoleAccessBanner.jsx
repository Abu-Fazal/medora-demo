import toast from 'react-hot-toast';
import { ShieldAlert } from 'lucide-react';
import { authService } from '../../services';
import Button from './Button';

export default function RoleAccessBanner({
  moduleLabel,
  currentRole,
  accessLevel = 'View',
  requiredAction = 'edit or delete records'
}) {
  const isBlocked = accessLevel === 'None';

  const handleSignInAdmin = () => {
    authService.loginDemo({ rememberShift: true });
    toast.success('Signed in as Pharmacy Store Admin');
  };

  return (
    <div
      role="status"
      className={`rounded-lg border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
        isBlocked
          ? 'bg-terracotta-tint border-accent-terracotta/40 text-on-terracotta-tint'
          : 'bg-amber-tint border-amber-turmeric/40 text-on-amber-tint'
      }`}
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <ShieldAlert
          size={17}
          className={isBlocked ? 'text-accent-terracotta-strong shrink-0 mt-0.5 sm:mt-0' : 'text-amber-turmeric shrink-0 mt-0.5 sm:mt-0'}
          aria-hidden="true"
        />
        <span className="font-label text-label-md leading-snug">
          <strong>Admin Access ({currentRole}):</strong>{' '}
          {isBlocked
            ? `Sign in as Store Admin to modify ${moduleLabel}.`
            : `Sign in as Store Admin to ${requiredAction}.`}
        </span>
      </div>

      <Button variant="secondary" size="sm" onClick={handleSignInAdmin} className="shrink-0">
        Sign In as Admin
      </Button>
    </div>
  );
}
