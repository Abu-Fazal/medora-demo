export const SCHEMA_VERSION = 3;
export const STORAGE_PREFIX = 'medora_v1_';

export const ENTITIES = {
  BRANCHES: 'branches',
  LICENCES: 'licences',
  PHARMACISTS: 'pharmacists',
  CATEGORIES: 'categories',
  MEDICINES: 'medicines',
  BATCHES: 'batches',
  PRICING: 'pricing',
  PRICE_HISTORY: 'price_history',
  QR_CODES: 'qr_codes',
  CMS_PAGES: 'cms_pages',
  MEDIA: 'media',
  SEO: 'seo',
  AUDIT_LOGS: 'audit_logs',
  SETTINGS: 'settings',
  AUTH_SESSION: 'auth_session',
  INQUIRIES: 'inquiries'
};

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PHARMACIST: 'PHARMACIST',
  STAFF_EDITOR: 'STAFF_EDITOR'
};

export const RX_SCHEDULES = {
  OTC: 'OTC',
  H: 'H',
  H1: 'H1'
};

export const STORAGE_TYPES = {
  ROOM: 'ROOM',
  COLD: 'COLD'
};

export const STOCK_STATUS = {
  IN_STOCK: 'IN_STOCK',
  LOW_STOCK: 'LOW_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK'
};

export const EXPIRY_BUCKETS = {
  EXPIRED: 'EXPIRED',
  CRITICAL: 'CRITICAL',
  WARNING: 'WARNING',
  HEALTHY: 'HEALTHY'
};

export const EXPIRY_THRESHOLDS_DAYS = {
  CRITICAL: 30,
  WARNING: 90
};

export const DEFAULT_PAGE_SIZE = 20;
export const AUDIT_LOG_CAP = 500;

export const DEMO_REFERENCE_DATE = '2026-12-30';

export const PUBLIC_STRIPPED_MEDICINE_FIELDS = [
  'qty',
  'batchNo',
  'expiryDate',
  'ptr',
  'ptc',
  'reorderLevel',
  'rackLocation'
];
