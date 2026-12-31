import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { FileUp, Lock, MapPin, Menu, Phone, UserRound, X } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_NAV_LINKS, PUBLIC_ROUTES } from '../../core/config/routes';
import { getFooterHoursSummary, getTodayHoursSummary } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, storeService } from '../../services';
import { ADMIN_MOTION, CustomCursor, MOTION_EASE, SmoothScrollProvider } from '../animations';
import { Button, PageSkeleton } from '../ui';

const CONTAINER_CLS =
  'w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16';

function MedoraLogoMark({ inverted = false }) {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-200 hover:rotate-3 shrink-0"
    >
      <rect
        x="0.5"
        y="0.5"
        width="33"
        height="33"
        rx="8"
        fill={inverted ? '#0F766E' : '#0B2E26'}
        stroke={inverted ? '#E6F4F1' : '#E4E2DC'}
      />
      <path
        d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z"
        fill={inverted ? '#FAF9F6' : '#0F766E'}
      />
      {!inverted && <rect x="13" y="15" width="8" height="4" rx="2" fill="#FAF9F6" />}
    </svg>
  );
}

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const userSession = useServiceData([ENTITIES.USER_SESSION], () => authService.getUserSession());
  const patientFirstName = userSession?.user?.name ? userSession.user.name.split(' ')[0] : '';

  const isOpen = branch?.isOpenPublic !== false;
  const rawPhone = branch?.phone || '+91 11 4082 9100';
  const telHref = `tel:${rawPhone.replace(/\s+/g, '')}`;
  const todayHoursLabel = getTodayHoursSummary(branch);
  const footerHoursLabel = getFooterHoursSummary(branch);

  const handleRxAction = () => {
    const rxBanner = document.getElementById('rx-banner');
    if (location.pathname === PUBLIC_ROUTES.HOME && rxBanner) {
      if (window.__lenis) {
        window.__lenis.scrollTo(rxBanner, { offset: -84 });
      } else {
        rxBanner.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(`${PUBLIC_ROUTES.CONTACT}#inquiry-form`);
  };

  return (
    <SmoothScrollProvider enabled>
      <CustomCursor />
      <div className="min-h-screen flex flex-col bg-page-canvas text-ink-charcoal overflow-x-clip">
        {/* 1. Top Authority Utility Strip (#0B2E26 Deep Forest Pine) */}
        <div className="bg-forest-pine text-on-forest-pine border-b border-primary/30 min-h-[36px] flex items-center medora-public-header no-print">
          <div className={`${CONTAINER_CLS} py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5`}>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <div className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full inline-block shrink-0 ${
                    isOpen ? 'bg-primary-tint animate-pulse' : 'bg-amber-turmeric'
                  }`}
                />
                <span className="font-label text-[11px] sm:text-label-sm tabular-nums">
                  {isOpen ? `Open Now · ${todayHoursLabel}` : 'Counter Currently Paused'}
                </span>
              </div>
              <span className="hidden md:inline font-label text-label-sm text-primary-tint tabular-nums">
                DL-20/21B: {branch?.licenceNo || 'DL-ND/20/2026/048192'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1">
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 font-label text-[11px] sm:text-label-sm text-on-forest-pine hover:text-primary-tint tabular-nums transition-colors duration-state-change"
                data-cursor="CALL"
              >
                <Phone size={13} aria-hidden="true" className="shrink-0" />
                <span>Emergency Desk: {rawPhone}</span>
              </a>
              <Link
                to={PUBLIC_ROUTES.LOCATION}
                className="hidden sm:inline-flex items-center gap-1.5 font-label text-label-sm text-primary-tint hover:underline transition-colors duration-state-change"
              >
                <MapPin size={13} aria-hidden="true" className="shrink-0" />
                <span>Store Locator</span>
              </Link>
              <Link
                to={ADMIN_ROUTES.LOGIN}
                className="inline-flex items-center gap-1.5 font-label text-[11px] sm:text-label-sm text-primary-tint hover:underline transition-colors duration-state-change"
              >
                <Lock size={12} aria-hidden="true" className="shrink-0" />
                <span>Admin Console</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Sticky Main Navbar (#FAF9F6 Warm Porcelain) */}
        <header className="sticky top-0 z-40 bg-page-canvas border-b border-border-architectural medora-public-header no-print">
          <div className={`${CONTAINER_CLS} h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6`}>
            <Link to={PUBLIC_ROUTES.HOME} className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0">
              <MedoraLogoMark />
              <span className="flex flex-col min-w-0">
                <span className="font-display text-[19px] sm:text-[22px] font-bold leading-none tracking-[-0.025em] text-ink-charcoal">
                  Medora
                </span>
                <span className="font-label text-[10px] sm:text-[11px] font-medium leading-none text-muted-slate mt-1">
                  Apothecary &amp; Pharmacy
                </span>
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
              {PUBLIC_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === PUBLIC_ROUTES.HOME}
                  className={({ isActive }) =>
                    `relative font-label text-label-lg py-1.5 transition-colors duration-150 whitespace-nowrap ${
                      isActive ? 'text-primary' : 'text-ink-charcoal hover:text-primary'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="public-nav-active-bar"
                          transition={ADMIN_MOTION.springPill}
                          aria-hidden="true"
                          className="absolute left-0 right-0 -bottom-px h-0.5 bg-primary rounded-full pointer-events-none"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {userSession?.authenticated ? (
                <Button
                  as={Link}
                  to={PUBLIC_ROUTES.ACCOUNT}
                  variant="primary"
                  size="md"
                  className="px-3 sm:px-3.5"
                >
                  <UserRound size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{patientFirstName || 'My Account'}</span>
                </Button>
              ) : (
                <Button
                  as={Link}
                  to={PUBLIC_ROUTES.LOGIN}
                  variant="secondary"
                  size="md"
                  className="px-3 sm:px-3.5"
                >
                  <UserRound size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">Patient Login</span>
                </Button>
              )}
              <Button variant="accent" size="md" onClick={handleRxAction} className="px-3 sm:px-4">
                <FileUp size={16} aria-hidden="true" />
                <span className="hidden md:inline">Upload Rx / Inquire</span>
              </Button>
              <Button
                variant="secondary"
                iconOnly
                className="lg:hidden"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                aria-label="Mobile Navigation"
                className="lg:hidden overflow-hidden border-t border-border-architectural bg-card-surface"
              >
                <div className="p-4 flex flex-col gap-1.5">
                  {PUBLIC_NAV_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === PUBLIC_ROUTES.HOME}
                      className={({ isActive }) =>
                        `px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
                          isActive
                            ? 'bg-primary-tint text-on-primary-tint'
                            : 'text-ink-charcoal hover:bg-stone-surface'
                        }`
                      }
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  ))}
                  <Link
                    to={PUBLIC_ROUTES.LOCATION}
                    className="px-3 py-2.5 rounded font-label text-label-lg text-ink-charcoal hover:bg-stone-surface"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Store Location
                  </Link>
                  <Link
                    to={userSession?.authenticated ? PUBLIC_ROUTES.ACCOUNT : PUBLIC_ROUTES.LOGIN}
                    className="px-3 py-2.5 rounded font-label text-label-lg text-primary hover:bg-primary-tint"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {userSession?.authenticated ? `My Portal (${patientFirstName})` : 'Patient Login / Book'}
                  </Link>
                  <Link
                    to={ADMIN_ROUTES.LOGIN}
                    className="px-3 py-2.5 rounded font-label text-label-lg text-muted-slate hover:bg-stone-surface"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin Login
                  </Link>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* 3. Main Page Content */}
        <main className="flex-1">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>

        {/* 4. Rich Editorial Footer (#0B2E26 Deep Forest Pine) */}
        <footer className="bg-forest-pine text-on-forest-pine border-t border-primary/30 medora-public-footer no-print">
          <div className={CONTAINER_CLS}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-12 lg:py-16 border-b border-primary/30">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <MedoraLogoMark inverted />
                  <span className="font-display text-headline-md text-on-forest-pine">Medora</span>
                </div>
                <p className="font-body text-body-sm text-primary-tint">
                  {branch?.name || 'Medora Apothecary & Retail Pharmacy'}. Batch-verified
                  prescription dispensing and 2°C to 8°C cold-chain care in New Delhi since{' '}
                  {branch?.establishedYear || 2011}.
                </p>
                <div className="flex flex-col gap-1 font-label text-label-sm text-primary-tint tabular-nums break-words">
                  <span>Form 20: {branch?.licenceNo || 'DL-ND/20/2026/048192'}</span>
                  <span>Form 21: {branch?.licenceForm21 || 'DL-ND/21/2026/048193'}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display text-[16px] font-semibold text-on-forest-pine mb-1">
                  Pharmacy
                </h3>
                <Link
                  to={PUBLIC_ROUTES.HOME}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Home
                </Link>
                <Link
                  to={PUBLIC_ROUTES.ABOUT}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  About Us
                </Link>
                <Link
                  to={PUBLIC_ROUTES.MEDICINES}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Medicine Listing
                </Link>
                <Link
                  to="/medicines/med_augmentin_625"
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Medicine Details
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display text-[16px] font-semibold text-on-forest-pine mb-1">
                  Clinical &amp; Trust
                </h3>
                <Link
                  to={PUBLIC_ROUTES.LICENCES}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Licence Details
                </Link>
                <Link
                  to={PUBLIC_ROUTES.PHARMACIST}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Pharmacist Details
                </Link>
                <Link
                  to={PUBLIC_ROUTES.CONTACT}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Contact Us
                </Link>
                <Link
                  to={PUBLIC_ROUTES.LOCATION}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Store Location
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display text-[16px] font-semibold text-on-forest-pine mb-1">
                  Store &amp; Legal
                </h3>
                <p className="font-body text-body-sm text-primary-tint">
                  {branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'},{' '}
                  {branch?.cityStatePin || 'New Delhi, Delhi 110048'}
                </p>
                <p className="font-label text-label-sm text-on-forest-pine tabular-nums">
                  {footerHoursLabel}
                </p>
                <Link
                  to={PUBLIC_ROUTES.PRIVACY_POLICY}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors mt-1"
                >
                  Privacy Policy
                </Link>
                <Link
                  to={PUBLIC_ROUTES.TERMS}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
                <Link
                  to={ADMIN_ROUTES.LOGIN}
                  className="font-body text-body-sm text-primary-tint hover:text-on-forest-pine hover:underline transition-colors"
                >
                  Staff Admin Login
                </Link>
              </div>
            </div>

            <div className="py-6 flex flex-wrap items-center justify-between gap-4 font-label text-label-sm text-primary-tint">
              <span>© 2026 Medora Apothecary &amp; Retail Pharmacy. All rights reserved.</span>
              <span className="tabular-nums">Emergency Desk: {rawPhone}</span>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
