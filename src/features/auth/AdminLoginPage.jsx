import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Eye,
  EyeOff,
  Info,
  LogIn,
  UserRound
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, licenceService, medicineService, storeService } from '../../services';
import { MagneticButton, MOTION_EASE, PageTransition } from '../../shared/animations';
import LoginBrandPanel from './components/LoginBrandPanel';

export default function AdminLoginPage() {
  const navigate = useNavigate();

  const { session, branch, licenceSummary, skuCount } = useServiceData(
    [ENTITIES.AUTH_SESSION, ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.LICENCES, ENTITIES.MEDICINES],
    () => ({
      session: authService.getSession(),
      branch: storeService.getActiveBranch(),
      licenceSummary: licenceService.getSummary(),
      skuCount: medicineService.listAdminMedicines().length
    })
  );

  const [email, setEmail] = useState('admin@medorapharmacy.in');
  const [password, setPassword] = useState('Medora@GK2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberShift, setRememberShift] = useState(true);
  const [resetNoteVisible, setResetNoteVisible] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [validationError, setValidationError] = useState('');

  const handleDemoBypass = () => {
    authService.loginDemo({ rememberShift });
    toast.success('Signed in to Medora Admin Console');
    navigate(ADMIN_ROUTES.DASHBOARD, { replace: true });
  };

  const handleCredentialLogin = (e) => {
    e.preventDefault();
    setValidationError('');
    const res = authService.loginWithCredentials({
      email,
      password,
      rememberShift
    });
    if (!res.ok) {
      const nextAttempts = Math.max(1, attemptsLeft - 1);
      setAttemptsLeft(nextAttempts);
      setValidationError(`${res.error} (${nextAttempts} attempt${nextAttempts === 1 ? '' : 's'} left.)`);
      return;
    }
    toast.success('Signed in to Medora Admin Console');
    navigate(ADMIN_ROUTES.DASHBOARD, { replace: true });
  };

  const handleSignOutExisting = () => {
    authService.logout();
    toast.success('Signed out of previous admin session');
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col lg:flex-row bg-page-canvas text-ink-charcoal medora-admin-shell">
        {/* Left Deep Forest Pine Brand Panel (45% on desktop) */}
        <LoginBrandPanel
          branch={branch}
          licenceSummary={licenceSummary}
          skuCount={skuCount}
        />

        {/* Right Warm Porcelain Auth Panel (55% on desktop) */}
        <main className="w-full lg:w-[55%] bg-page-canvas px-4 py-8 sm:px-8 sm:py-12 lg:p-12 2xl:p-16 flex flex-col items-center justify-center gap-6">
          {/* Active Session Notice if Already Signed In */}
          {session?.authenticated && (
            <div className="w-full max-w-[440px] 2xl:max-w-[464px] bg-primary-tint border border-primary/30 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <CircleCheck size={17} className="text-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-primary-tint truncate">
                  Active Admin: <strong>{session.user?.name || 'Dr. R. K. Verma'}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={ADMIN_ROUTES.DASHBOARD}
                  className="px-3 py-1 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm font-semibold transition-colors"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOutExisting}
                  className="px-2.5 py-1 rounded bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface font-label text-label-sm cursor-pointer transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {/* Single Admin Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.32, ease: MOTION_EASE }}
            className="w-full max-w-[440px] 2xl:max-w-[464px] bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-7 lg:p-8 flex flex-col gap-5 shadow-sm"
          >
            <div className="pb-4 border-b border-border-architectural">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-[11px] font-semibold mb-2">
                Single Store Admin Access
              </span>
              <h2 className="font-display text-headline-md text-ink-charcoal">
                Sign in to Admin Console
              </h2>
              <p className="font-body text-body-sm text-muted-slate mt-1">
                Manage inventory, patient refill reminders, appointments, and storefront data
              </p>
            </div>

            {/* 1-Click Demo Admin Access */}
            <div className="bg-stone-surface border border-border-architectural rounded-lg p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm font-semibold text-ink-charcoal">
                  Pharmacy Admin (Dr. R. K. Verma)
                </span>
                <span className="font-label text-[11px] text-primary font-semibold">Full Access</span>
              </div>

              <MagneticButton
                type="button"
                onClick={handleDemoBypass}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg font-semibold transition-colors duration-state-change cursor-pointer border-0"
              >
                <LogIn size={16} aria-hidden="true" />
                <span>Enter Admin Dashboard</span>
              </MagneticButton>
            </div>

            {/* Admin Credentials Form */}
            <form onSubmit={handleCredentialLogin} noValidate className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="font-label text-label-md font-medium text-ink-charcoal block mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  autoComplete="username"
                  required
                  className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3.5 py-2.5 font-body text-body-md text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary focus:shadow-focus transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="font-label text-label-md font-medium text-ink-charcoal"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetNoteVisible((prev) => !prev)}
                    className="font-label text-label-sm font-medium text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas pl-3.5 pr-11 py-2.5 font-body text-body-md text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-muted-slate hover:text-ink-charcoal bg-transparent border-0 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff size={17} aria-hidden="true" />
                    ) : (
                      <Eye size={17} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberShift}
                    onChange={(e) => setRememberShift(e.target.checked)}
                    className="w-4 h-4 rounded border-border-architectural accent-primary cursor-pointer"
                  />
                  <span className="font-body text-body-sm text-ink-charcoal">
                    Keep me signed in (8h shift)
                  </span>
                </label>
              </div>

              <MagneticButton
                type="submit"
                className="group adm-press w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-lg font-semibold cursor-pointer border-0 mt-0.5"
              >
                <span>Sign In to Dashboard</span>
                <ArrowRight size={16} aria-hidden="true" className="adm-arrow" />
              </MagneticButton>

              <AnimatePresence initial={false}>
                {validationError && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.18, ease: MOTION_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-lg bg-terracotta-tint border border-accent-terracotta/30 px-3.5 py-2.5 flex items-start gap-2">
                      <Info
                        size={15}
                        className="text-accent-terracotta-strong shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="font-label text-label-sm text-on-terracotta-tint tabular-nums leading-snug">
                        {validationError}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {resetNoteVisible && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.18, ease: MOTION_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-lg bg-primary-tint border border-primary/30 px-3.5 py-2.5 font-body text-body-sm text-on-primary-tint leading-relaxed">
                      Use pre-filled demo credentials or click <strong>Enter Admin Dashboard</strong>{' '}
                      above for immediate demo access.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              to={PUBLIC_ROUTES.LOGIN}
              className="group inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline"
            >
              <UserRound size={15} aria-hidden="true" className="adm-icon" />
              <span>Patient / Customer Login</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.HOME}
              className="group inline-flex items-center gap-1.5 font-label text-label-md text-muted-slate hover:text-primary transition-colors duration-150"
            >
              <ArrowLeft
                size={15}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
              />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
