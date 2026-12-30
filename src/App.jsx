import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import toast, { Toaster } from 'react-hot-toast';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from './core/config/routes';
import { eventBus, QUOTA_WARNING_EVENT } from './core/storage/eventBus';
import PublicLayout from './shared/layouts/PublicLayout';
import AdminLayout from './shared/layouts/AdminLayout';
import { ErrorBoundary, PageSkeleton } from './shared/ui';

// Lazy-loaded Public Pages (Exact 11 Routes)
const HomePage = lazy(() => import('./features/home/HomePage'));
const AboutPage = lazy(() => import('./features/about/AboutPage'));
const MedicinesPage = lazy(() => import('./features/medicines/MedicinesPage'));
const MedicineDetailPage = lazy(() => import('./features/medicines/MedicineDetailPage'));
const LicencesPage = lazy(() => import('./features/licences/LicencesPage'));
const PharmacistPage = lazy(() => import('./features/pharmacists/PharmacistPage'));
const ContactPage = lazy(() => import('./features/store-profile/ContactPage'));
const LocationPage = lazy(() => import('./features/store-profile/LocationPage'));
const PrivacyPolicyPage = lazy(() => import('./features/legal/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./features/legal/TermsPage'));
const NotFoundPage = lazy(() => import('./features/legal/NotFoundPage'));

// Lazy-loaded Admin Login + Exact 12 Admin Sidebar Routes
const AdminLoginPage = lazy(() => import('./features/auth/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./features/dashboard/AdminDashboardPage'));
const AdminStoreProfilePage = lazy(() => import('./features/store-profile/AdminStoreProfilePage'));
const AdminLicencesPage = lazy(() => import('./features/licences/AdminLicencesPage'));
const AdminPharmacistPage = lazy(() => import('./features/pharmacists/AdminPharmacistPage'));
const AdminMedicinesPage = lazy(() => import('./features/medicines/AdminMedicinesPage'));
const AdminInventoryPage = lazy(() => import('./features/inventory/AdminInventoryPage'));
const AdminPricingPage = lazy(() => import('./features/pricing/AdminPricingPage'));
const AdminQrStudioPage = lazy(() => import('./features/qr-code/AdminQrStudioPage'));
const AdminPageBuilderPage = lazy(() => import('./features/page-builder/AdminPageBuilderPage'));
const AdminMediaLibraryPage = lazy(() => import('./features/media-library/AdminMediaLibraryPage'));
const AdminSeoSettingsPage = lazy(() => import('./features/seo-settings/AdminSeoSettingsPage'));
const AdminSettingsPage = lazy(() => import('./features/settings/AdminSettingsPage'));

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        {/* Admin Login (Standalone Auth Layout) */}
        <Route path={ADMIN_ROUTES.LOGIN} element={<AdminLoginPage />} />

        {/* Admin Console (Exact 12 Sidebar Routes inside persistent AdminLayout) */}
        <Route path={ADMIN_ROUTES.DASHBOARD} element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="store-profile" element={<AdminStoreProfilePage />} />
          <Route path="licences" element={<AdminLicencesPage />} />
          <Route path="pharmacist" element={<AdminPharmacistPage />} />
          <Route path="medicines" element={<AdminMedicinesPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="pricing" element={<AdminPricingPage />} />
          <Route path="qr-code" element={<AdminQrStudioPage />} />
          <Route path="page-builder" element={<AdminPageBuilderPage />} />
          <Route path="media" element={<AdminMediaLibraryPage />} />
          <Route path="seo" element={<AdminSeoSettingsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Public Website (Exact 11 Routes inside persistent PublicLayout with Lenis + CustomCursor) */}
        <Route element={<PublicLayout />}>
          <Route path={PUBLIC_ROUTES.HOME} element={<HomePage />} />
          <Route path={PUBLIC_ROUTES.ABOUT} element={<AboutPage />} />
          <Route path={PUBLIC_ROUTES.MEDICINES} element={<MedicinesPage />} />
          <Route path={PUBLIC_ROUTES.MEDICINE_DETAIL} element={<MedicineDetailPage />} />
          <Route path={PUBLIC_ROUTES.LICENCES} element={<LicencesPage />} />
          <Route path={PUBLIC_ROUTES.PHARMACIST} element={<PharmacistPage />} />
          <Route path={PUBLIC_ROUTES.CONTACT} element={<ContactPage />} />
          <Route path={PUBLIC_ROUTES.LOCATION} element={<LocationPage />} />
          <Route path={PUBLIC_ROUTES.PRIVACY_POLICY} element={<PrivacyPolicyPage />} />
          <Route path={PUBLIC_ROUTES.TERMS} element={<TermsPage />} />
          <Route path={PUBLIC_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  useEffect(() => {
    const off = eventBus.on(QUOTA_WARNING_EVENT, ({ message }) => {
      toast.error(message || 'Local storage quota exceeded.');
    });
    return off;
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTopOnRoute />
          <AppRoutes />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#0B2E26',
                color: '#FFFFFF',
                border: '1px solid #0F766E',
                borderRadius: '8px',
                fontFamily: '"Geist", system-ui, sans-serif',
                fontSize: '13px'
              }
            }}
          />
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
