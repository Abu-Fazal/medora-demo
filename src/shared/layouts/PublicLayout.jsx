import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FileUp,
  Lock,
  MapPin,
  Menu,
  Phone,
  Search,
  X
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_NAV_LINKS, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { cmsService, storeService } from '../../services';
import { CustomCursor, SmoothScrollProvider } from '../animations';
import { Button, PageSkeleton } from '../ui';
import './layouts.css';

function MedoraLogoMark({ inverted = false }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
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

  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const cms = useServiceData([ENTITIES.CMS_PAGES], () => cmsService.getState());

  const isOpen = branch?.isOpenPublic !== false;
  const announcement = cms?.announcement;
  const activeLang = cms?.activeLanguage || 'en';

  return (
    <SmoothScrollProvider enabled>
      <CustomCursor />
      <div className="pub-shell">
        {/* Optional Admin-Controlled Announcement Bar */}
        {announcement?.enabled && (
          <div className="pub-announcement-bar no-print">
            <span>{activeLang === 'hi' ? announcement.textHi : announcement.textEn} </span>
            {announcement.linkTo && (
              <Link
                to={announcement.linkTo}
                style={{ textDecoration: 'underline', fontWeight: 600, marginLeft: 6 }}
              >
                {announcement.linkLabel || 'View details'}
              </Link>
            )}
          </div>
        )}

        {/* 1. Top Authority Utility Strip (#0B2E26) */}
        <div className="pub-utility-strip medora-public-header no-print">
          <div className="medora-container pub-utility-inner">
            <div className="pub-utility-group">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: isOpen ? 'var(--color-primary-tint)' : 'var(--color-amber-turmeric)'
                  }}
                />
                <span className="label-sm tabular-nums">
                  {isOpen ? 'Open Now, 8:00 AM to 11:00 PM' : 'Counter Currently Paused'}
                </span>
              </div>
              <span
                className="label-sm tabular-nums"
                style={{ color: 'var(--color-primary-tint)' }}
              >
                DL-20/21B: {branch?.licenceNo || 'DL-ND/20/2026/048192'}
              </span>
            </div>

            <div className="pub-utility-group">
              <a
                href={`tel:${(branch?.phone || '+911140829100').replace(/\s+/g, '')}`}
                className="pub-utility-link tabular-nums"
                data-cursor="CALL"
              >
                <Phone size={13} aria-hidden="true" />
                <span>Emergency Desk: {branch?.phone || '+91 11 4082 9100'}</span>
              </a>
              <Link to={PUBLIC_ROUTES.LOCATION} className="pub-utility-link pub-utility-link-tint">
                <MapPin size={13} aria-hidden="true" />
                <span>Store Locator</span>
              </Link>
              <Link to={ADMIN_ROUTES.LOGIN} className="pub-utility-link pub-utility-link-tint">
                <Lock size={12} aria-hidden="true" />
                <span>Admin Console</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Sticky Main Navbar (#FAF9F6) */}
        <header className="pub-navbar medora-public-header no-print">
          <div className="medora-container pub-navbar-inner">
            <Link to={PUBLIC_ROUTES.HOME} className="pub-brand">
              <MedoraLogoMark />
              <span className="pub-brand-text">
                <span className="pub-brand-name">Medora</span>
                <span className="pub-brand-sub">Apothecary &amp; Pharmacy</span>
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="pub-nav-links">
              {PUBLIC_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === PUBLIC_ROUTES.HOME}
                  className={({ isActive }) => `pub-nav-link${isActive ? ' active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pub-nav-actions">
              <Button
                variant="secondary"
                iconOnly
                aria-label="Search medicines catalog"
                onClick={() => navigate(PUBLIC_ROUTES.MEDICINES)}
              >
                <Search size={18} />
              </Button>
              <Button
                as={Link}
                to={`${PUBLIC_ROUTES.CONTACT}#inquiry-form`}
                variant="accent"
                size="md"
              >
                <FileUp size={16} aria-hidden="true" />
                <span className="pub-cta-text">Upload Rx / Inquire</span>
              </Button>
              <Button
                variant="secondary"
                iconOnly
                className="pub-mobile-menu-btn"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </Button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav aria-label="Mobile Navigation" className="pub-mobile-nav">
              {PUBLIC_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === PUBLIC_ROUTES.HOME}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link to={PUBLIC_ROUTES.LOCATION} onClick={() => setMobileMenuOpen(false)}>
                Store Location
              </Link>
              <Link to={ADMIN_ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                Admin Console
              </Link>
            </nav>
          )}
        </header>

        {/* 3. Main Page Content */}
        <main className="pub-main">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>

        {/* 4. Rich Editorial Footer (#0B2E26) */}
        <footer className="pub-footer medora-public-footer no-print">
          <div className="medora-container">
            <div className="pub-footer-grid">
              <div className="pub-footer-col">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MedoraLogoMark inverted />
                  <span
                    className="headline-md"
                    style={{ color: 'var(--color-on-forest-pine)' }}
                  >
                    Medora
                  </span>
                </div>
                <p className="body-sm" style={{ color: 'var(--color-primary-tint)' }}>
                  {branch?.name || 'Medora Apothecary & Retail Pharmacy'}. Batch-verified
                  prescription dispensing and 2C to 8C cold-chain care in New Delhi since{' '}
                  {branch?.establishedYear || 2011}.
                </p>
                <div
                  className="label-sm tabular-nums"
                  style={{
                    color: 'var(--color-primary-tint)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <span>Form 20: {branch?.licenceNo || 'DL-ND/20/2026/048192'}</span>
                  <span>Form 21: {branch?.licenceForm21 || 'DL-ND/21/2026/048193'}</span>
                </div>
              </div>

              <div className="pub-footer-col">
                <h3 className="pub-footer-heading">Pharmacy</h3>
                <Link to={PUBLIC_ROUTES.HOME} className="pub-footer-link">
                  Home
                </Link>
                <Link to={PUBLIC_ROUTES.ABOUT} className="pub-footer-link">
                  About Us
                </Link>
                <Link to={PUBLIC_ROUTES.MEDICINES} className="pub-footer-link">
                  Medicine Listing
                </Link>
                <Link to="/medicines/med_augmentin_625" className="pub-footer-link">
                  Medicine Details
                </Link>
              </div>

              <div className="pub-footer-col">
                <h3 className="pub-footer-heading">Clinical &amp; Trust</h3>
                <Link to={PUBLIC_ROUTES.LICENCES} className="pub-footer-link">
                  Licence Details
                </Link>
                <Link to={PUBLIC_ROUTES.PHARMACIST} className="pub-footer-link">
                  Pharmacist Details
                </Link>
                <Link to={PUBLIC_ROUTES.CONTACT} className="pub-footer-link">
                  Contact Us
                </Link>
                <Link to={PUBLIC_ROUTES.LOCATION} className="pub-footer-link">
                  Store Location
                </Link>
              </div>

              <div className="pub-footer-col">
                <h3 className="pub-footer-heading">Store &amp; Legal</h3>
                <p className="body-sm" style={{ color: 'var(--color-primary-tint)' }}>
                  {branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'},{' '}
                  {branch?.cityStatePin || 'New Delhi, Delhi 110048'}
                </p>
                <p className="label-sm tabular-nums" style={{ color: 'var(--color-on-forest-pine)' }}>
                  Daily: 8:00 AM to 11:00 PM
                </p>
                <Link to={PUBLIC_ROUTES.PRIVACY_POLICY} className="pub-footer-link">
                  Privacy Policy
                </Link>
                <Link to={PUBLIC_ROUTES.TERMS} className="pub-footer-link">
                  Terms &amp; Conditions
                </Link>
                <Link to={ADMIN_ROUTES.LOGIN} className="pub-footer-link">
                  Staff Admin Login
                </Link>
              </div>
            </div>

            <div className="pub-footer-bottom">
              <span>© 2026 Medora Apothecary &amp; Retail Pharmacy. All rights reserved.</span>
              <span className="tabular-nums">
                Emergency Desk: {branch?.phone || '+91 11 4082 9100'}
              </span>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
