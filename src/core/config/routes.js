/**
 * Single source of truth for exact locked routes:
 * 11 Public Routes + Admin Login + 12 Exact Admin Sidebar Routes.
 */

export const PUBLIC_ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  MEDICINES: '/medicines',
  MEDICINE_DETAIL: '/medicines/:id',
  LICENCES: '/licences',
  PHARMACIST: '/pharmacist',
  CONTACT: '/contact',
  LOCATION: '/location',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS: '/terms',
  NOT_FOUND: '*'
};

export const ADMIN_ROUTES = {
  LOGIN: '/admin/login',
  DASHBOARD: '/admin',
  STORE_PROFILE: '/admin/store-profile',
  LICENCES: '/admin/licences',
  PHARMACIST: '/admin/pharmacist',
  MEDICINES: '/admin/medicines',
  INVENTORY: '/admin/inventory',
  PRICING: '/admin/pricing',
  QR_CODE: '/admin/qr-code',
  PAGE_BUILDER: '/admin/page-builder',
  MEDIA: '/admin/media',
  SEO: '/admin/seo',
  SETTINGS: '/admin/settings'
};

export const PUBLIC_NAV_LINKS = [
  { label: 'Home', to: PUBLIC_ROUTES.HOME },
  { label: 'Medicines', to: PUBLIC_ROUTES.MEDICINES },
  { label: 'About Us', to: PUBLIC_ROUTES.ABOUT },
  { label: 'Licences', to: PUBLIC_ROUTES.LICENCES },
  { label: 'Pharmacist', to: PUBLIC_ROUTES.PHARMACIST },
  { label: 'Contact', to: PUBLIC_ROUTES.CONTACT }
];

export const ADMIN_SIDEBAR_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', to: ADMIN_ROUTES.DASHBOARD, icon: 'LayoutDashboard', end: true },
  { key: 'store-profile', label: 'Store Profile', to: ADMIN_ROUTES.STORE_PROFILE, icon: 'Store' },
  { key: 'licences', label: 'Drug Licence', to: ADMIN_ROUTES.LICENCES, icon: 'ShieldCheck' },
  { key: 'pharmacist', label: 'Pharmacist', to: ADMIN_ROUTES.PHARMACIST, icon: 'BadgeCheck' },
  { key: 'medicines', label: 'Medicines', to: ADMIN_ROUTES.MEDICINES, icon: 'Pill' },
  { key: 'inventory', label: 'Inventory / Stock', to: ADMIN_ROUTES.INVENTORY, icon: 'Package', showAlertBadge: true },
  { key: 'pricing', label: 'Pricing', to: ADMIN_ROUTES.PRICING, icon: 'Tag' },
  { key: 'qr-code', label: 'QR Code', to: ADMIN_ROUTES.QR_CODE, icon: 'QrCode' },
  { key: 'page-builder', label: 'Page Builder', to: ADMIN_ROUTES.PAGE_BUILDER, icon: 'LayoutTemplate' },
  { key: 'media', label: 'Media Library', to: ADMIN_ROUTES.MEDIA, icon: 'Images' },
  { key: 'seo', label: 'SEO Settings', to: ADMIN_ROUTES.SEO, icon: 'Search' },
  { key: 'settings', label: 'Settings', to: ADMIN_ROUTES.SETTINGS, icon: 'SlidersHorizontal' }
];
