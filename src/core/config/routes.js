/**
 * Single source of truth for application routes:
 * Public Website + Patient Portal (/login, /account) + Single Admin Console.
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
  LOGIN: '/login',
  ACCOUNT: '/account',
  NOT_FOUND: '*'
};

export const ADMIN_ROUTES = {
  LOGIN: '/admin/login',
  DASHBOARD: '/admin',
  REFILLS: '/admin/refills',
  INQUIRIES: '/admin/inquiries',
  STORE_PROFILE: '/admin/store-profile',
  LICENCES: '/admin/licences',
  PHARMACIST: '/admin/pharmacist',
  MEDICINES: '/admin/medicines',
  INVENTORY: '/admin/inventory',
  PRICING: '/admin/pricing'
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
  { key: 'refills', label: 'Refill Reminders', to: ADMIN_ROUTES.REFILLS, icon: 'BellRing', showRefillBadge: true },
  { key: 'inquiries', label: 'Inquiries / Rx', to: ADMIN_ROUTES.INQUIRIES, icon: 'Inbox', showInquiryBadge: true },
  { key: 'store-profile', label: 'Store Profile', to: ADMIN_ROUTES.STORE_PROFILE, icon: 'Store' },
  { key: 'licences', label: 'Drug Licence', to: ADMIN_ROUTES.LICENCES, icon: 'ShieldCheck' },
  { key: 'pharmacist', label: 'Pharmacist', to: ADMIN_ROUTES.PHARMACIST, icon: 'BadgeCheck' },
  { key: 'medicines', label: 'Medicines', to: ADMIN_ROUTES.MEDICINES, icon: 'Pill' },
  { key: 'inventory', label: 'Inventory / Stock', to: ADMIN_ROUTES.INVENTORY, icon: 'Package', showAlertBadge: true },
  { key: 'pricing', label: 'Pricing', to: ADMIN_ROUTES.PRICING, icon: 'Tag' }
];
