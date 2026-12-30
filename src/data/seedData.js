import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import storeSeed from './seeds/store.seed.json';
import licencesSeed from './seeds/licences.seed.json';
import pharmacistsSeed from './seeds/pharmacists.seed.json';
import categoriesSeed from './seeds/categories.seed.json';
import medicinesSeed from './seeds/medicines.seed.json';
import batchesSeed from './seeds/batches.seed.json';
import pricingSeed from './seeds/pricing.seed.json';
import qrCodesSeed from './seeds/qrCodes.seed.json';
import cmsPagesSeed from './seeds/cmsPages.seed.json';
import mediaSeed from './seeds/media.seed.json';
import seoSeed from './seeds/seo.seed.json';
import auditLogsSeed from './seeds/auditLogs.seed.json';

export const DEFAULT_SETTINGS_SEED = {
  activeBranchId: 'branch_gk2',
  weeklyAuditStatus: 'PENDING',
  weeklyLastUpdated: '2026-12-28',
  publicExposeStockQty: false,
  theme: {
    forestPine: '#0B2E26',
    primary: '#0F766E',
    accentTerracotta: '#E04F33',
    accentTerracottaStrong: '#C93D22',
    pageCanvas: '#FAF9F6'
  },
  roles: [
    {
      role: 'SUPER_ADMIN',
      label: 'Super Admin (Dr. R. K. Verma)',
      permissions: { medicines: 'Full', stock: 'Full', pricing: 'Full', licences: 'Full', publish: 'Full' }
    },
    {
      role: 'PHARMACIST',
      label: 'Pharmacist (Priya Nair)',
      permissions: { medicines: 'Edit', stock: 'Full', pricing: 'View', licences: 'View', publish: 'None' }
    },
    {
      role: 'STAFF_EDITOR',
      label: 'Staff Editor (Arvind Mehta)',
      permissions: { medicines: 'Edit', stock: 'Edit', pricing: 'None', licences: 'None', publish: 'None' }
    }
  ],
  security: {
    lastPasswordChangedAt: '2026-11-15T10:00:00Z',
    activeSessions: [
      {
        sessionId: 'sess_counter_1',
        device: 'Billing Counter Terminal 1 (Chrome)',
        location: 'New Delhi',
        status: 'Active',
        current: true
      }
    ]
  }
};

export const SEED_MAP = {
  [ENTITIES.BRANCHES]: storeSeed,
  [ENTITIES.LICENCES]: licencesSeed,
  [ENTITIES.PHARMACISTS]: pharmacistsSeed,
  [ENTITIES.CATEGORIES]: categoriesSeed,
  [ENTITIES.MEDICINES]: medicinesSeed,
  [ENTITIES.BATCHES]: batchesSeed,
  [ENTITIES.PRICING]: pricingSeed.items,
  [ENTITIES.PRICE_HISTORY]: pricingSeed.history,
  [ENTITIES.QR_CODES]: qrCodesSeed,
  [ENTITIES.CMS_PAGES]: cmsPagesSeed,
  [ENTITIES.MEDIA]: mediaSeed,
  [ENTITIES.SEO]: seoSeed,
  [ENTITIES.AUDIT_LOGS]: auditLogsSeed,
  [ENTITIES.SETTINGS]: DEFAULT_SETTINGS_SEED,
  [ENTITIES.INQUIRIES]: []
};

let initialized = false;

export function initializeSeedRegistry() {
  if (initialized) return;
  for (const [entity, data] of Object.entries(SEED_MAP)) {
    storageAdapter.registerSeed(entity, data);
  }
  initialized = true;
}

initializeSeedRegistry();
