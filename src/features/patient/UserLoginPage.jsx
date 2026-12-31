import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CalendarDays,
  CircleCheck,
  Eye,
  EyeOff,
  Info,
  LogIn,
  Pill,
  ShieldCheck
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, storeService } from '../../services';
import {
  ADMIN_MOTION,
  CardReveal,
  CropTextReveal,
  CubertoButton,
  MOTION_EASE,
  PageTransition,
  ScrollStaggerGroup
} from '../../shared/animations';

export default function UserLoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin'); // 'signin' | 'register'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('aarav.sharma@gmail.com');
  const [password, setPassword] = useState('Patient@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const { userSession, branch } = useServiceData(
    [ENTITIES.USER_SESSION, ENTITIES.BRANCHES, ENTITIES.SETTINGS],
    () => ({
      userSession: authService.getUserSession(),
      branch: storeService.getActiveBranch()
    })
  );

  const handleQuickDemoLogin = () => {
    authService.loginUserDemo();
    toast.success('Signed in as Aarav Sharma (Patient Account)');
    navigate(PUBLIC_ROUTES.ACCOUNT, { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = authService.loginUserWithCredentials({
      fullName,
      phone,
      email,
      password,
      mode
    });
    if (!res.ok) {
      setError(res.error || 'Please verify your details.');
      return;
    }
    toast.success(
      mode === 'register'
        ? `Welcome to Medora, ${res.session.user.name}!`
        : `Welcome back, ${res.session.user.name}!`
    );
    navigate(PUBLIC_ROUTES.ACCOUNT, { replace: true });
  };

  const highlights = [
    {
      icon: Pill,
      title: 'Order Medicines & Track Courses',
      desc: 'Order prescriptions or OTC packs and see exact end dates and next refill visits.'
    },
    {
      icon: CalendarDays,
      title: 'Book Pharmacist Consultations',
      desc: 'Schedule in-store, phone, or dosage review appointments with registered M.Pharm staff.'
    },
    {
      icon: BellRing,
      title: 'Timely Refill Reminders',
      desc: 'Receive pharmacist alerts 1 day before your ongoing medicines run out.'
    }
  ];

  return (
    <PageTransition>
      <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Editorial Patient Care Panel (5 cols) */}
          <div className="lg:col-span-5 bg-forest-pine text-on-forest-pine rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 border border-primary/35">
            <div className="flex flex-col gap-5">
              <CardReveal immediate y={18} duration={1.05}>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/30 border border-primary/50 font-label text-label-sm text-primary-tint w-fit">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Medora Patient &amp; Refill Portal</span>
                </span>
              </CardReveal>

              <CropTextReveal
                as="h1"
                immediate
                delay={0.08}
                text="Order medicines, book consultations & never miss a refill."
                accentPhrase="never miss a refill."
                accentClassName="text-primary-tint"
                className="font-display text-[28px] sm:text-[34px] leading-[1.18] font-bold tracking-[-0.025em] text-on-forest-pine"
              />

              <CropTextReveal
                as="p"
                variant="paragraph"
                immediate
                delay={0.2}
                text={`Sign in to your Medora customer account at ${branch?.shortName || 'Greater Kailash II (Main)'} to manage prescriptions, pharmacist appointments, and daily medicine schedules.`}
                className="font-body text-body-md text-primary-tint leading-relaxed"
              />
            </div>

            <ScrollStaggerGroup
              selector=".patient-highlight-card"
              y={32}
              duration={1.3}
              stagger={0.09}
              className="flex flex-col gap-3.5"
            >
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="patient-highlight-card cb-bento-card rounded-lg bg-forest-pine-hover border border-primary/40 hover:border-primary p-3.5 flex items-start gap-3"
                  >
                    <span className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="font-label text-label-md font-semibold text-on-forest-pine block">
                        {item.title}
                      </span>
                      <span className="font-body text-body-sm text-primary-tint block mt-0.5 leading-snug">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                );
              })}
            </ScrollStaggerGroup>
          </div>

          {/* Right Patient Auth Card (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-center items-center gap-5">
            {userSession?.authenticated && (
              <div className="w-full max-w-[480px] bg-primary-tint border border-primary/30 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CircleCheck size={17} className="text-primary shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-sm text-on-primary-tint truncate">
                    Signed in as <strong>{userSession.user?.name}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={PUBLIC_ROUTES.ACCOUNT}
                    className="px-3 py-1 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm font-semibold"
                  >
                    My Portal
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      authService.logoutUser();
                      toast.success('Signed out of patient account');
                    }}
                    className="px-2.5 py-1 rounded bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface font-label text-label-sm cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            <CardReveal immediate delay={0.14} y={36} duration={1.4} className="w-full max-w-[480px]">
            <div className="w-full bg-card-surface border border-border-architectural rounded-xl p-6 sm:p-8 flex flex-col gap-5">
              {/* Mode Switcher: Sign In | New Patient */}
              <div className="grid grid-cols-2 gap-1 bg-stone-surface p-1 rounded-lg border border-border-architectural">
                {[
                  { key: 'signin', label: 'Patient Sign In' },
                  { key: 'register', label: 'New Patient Account' }
                ].map((tab) => {
                  const isActive = mode === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setMode(tab.key);
                        setError('');
                      }}
                      className={`relative py-2 rounded font-label text-label-sm font-semibold border-0 cursor-pointer transition-colors duration-150 ${
                        isActive
                          ? 'text-ink-charcoal'
                          : 'bg-transparent text-muted-slate hover:text-ink-charcoal'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="patient-login-mode-pill"
                          transition={ADMIN_MOTION.springPill}
                          aria-hidden="true"
                          className="absolute inset-0 rounded bg-card-surface shadow-sm pointer-events-none"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 1-Click Demo Patient Access */}
              <div className="bg-primary-tint/55 border border-primary/30 rounded-lg p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm font-semibold text-on-primary-tint">
                    Quick Demo Patient (Aarav Sharma)
                  </span>
                  <span className="font-label text-[11px] text-primary font-semibold">
                    2 Active Refills
                  </span>
                </div>
                <CubertoButton
                  type="button"
                  variant="primary"
                  onClick={handleQuickDemoLogin}
                  icon={<LogIn size={16} aria-hidden="true" />}
                  className="w-full px-4 py-2.5 text-label-lg"
                >
                  Enter Patient Portal (1-Click Demo)
                </CubertoButton>
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <AnimatePresence initial={false}>
                  {mode === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: MOTION_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor="user-name"
                            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                          >
                            Full Name *
                          </label>
                          <input
                            id="user-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Rohan Verma"
                            className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="user-phone"
                            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                          >
                            Mobile / WhatsApp *
                          </label>
                          <input
                            id="user-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98110 XXXXX"
                            className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label
                    htmlFor="user-email"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="user-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3.5 py-2.5 font-body text-body-md text-ink-charcoal focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="user-password"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="user-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      className="w-full rounded-lg border border-border-architectural bg-page-canvas pl-3.5 pr-11 py-2.5 font-body text-body-md text-ink-charcoal focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-1"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {error && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: MOTION_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-lg bg-terracotta-tint border border-accent-terracotta/30 px-3 py-2 flex items-start gap-2">
                        <Info size={15} className="text-accent-terracotta-strong shrink-0 mt-0.5" />
                        <span className="font-label text-label-sm text-on-terracotta-tint">{error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <CubertoButton
                  type="submit"
                  variant="accent"
                  trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
                  className="w-full px-5 py-3 text-label-lg"
                >
                  {mode === 'register' ? 'Create Account & Continue' : 'Sign In as Patient'}
                </CubertoButton>
              </form>
            </div>
            </CardReveal>

            <div className="flex flex-wrap items-center justify-center gap-5 font-label text-label-sm">
              <Link to={PUBLIC_ROUTES.HOME} className="inline-flex items-center gap-1.5 text-muted-slate hover:text-primary">
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Back to Storefront</span>
              </Link>
              <Link to={ADMIN_ROUTES.LOGIN} className="text-muted-slate hover:text-primary">
                Pharmacy Admin Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
