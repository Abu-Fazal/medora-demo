import { ENTITIES, PUBLIC_STRIPPED_MEDICINE_FIELDS, STOCK_STATUS } from '../core/config/constants';
import { aggregateMedicineStock } from '../core/algorithms/fefoExpiry.algo';
import { createFilterEngine } from '../core/algorithms/filterEngine.algo';
import { createSearchIndex } from '../core/algorithms/searchIndex.algo';
import { storageAdapter } from '../core/storage/storage.adapter';
import { eventBus, STORE_UPDATED_EVENT } from '../core/storage/eventBus';
import { slugify } from '../core/utils/formatters';
import { auditService } from './audit.service';
import '../data/seedData';

let cachedSearchIndex = null;
let cachedFilterEngine = null;
let cachedMergedRecords = null;

function invalidateCatalogCache() {
  cachedSearchIndex = null;
  cachedFilterEngine = null;
  cachedMergedRecords = null;
}

eventBus.on(STORE_UPDATED_EVENT, ({ entity }) => {
  if (
    entity === '*' ||
    entity === ENTITIES.MEDICINES ||
    entity === ENTITIES.CATEGORIES ||
    entity === ENTITIES.BATCHES ||
    entity === ENTITIES.PRICING ||
    entity === ENTITIES.SETTINGS
  ) {
    invalidateCatalogCache();
  }
});

function buildMergedAdminRecords() {
  if (cachedMergedRecords) return cachedMergedRecords;

  const medicines = storageAdapter.getItems(ENTITIES.MEDICINES, []);
  const categories = storageAdapter.getItems(ENTITIES.CATEGORIES, []);
  const batches = storageAdapter.getItems(ENTITIES.BATCHES, []);
  const pricing = storageAdapter.getItems(ENTITIES.PRICING, []);

  const catMap = new Map(categories.map((c) => [c.categoryId, c]));
  const priceMap = new Map(pricing.map((p) => [p.medicineId, p]));
  const batchGroups = new Map();

  for (const b of batches) {
    if (!batchGroups.has(b.medicineId)) batchGroups.set(b.medicineId, []);
    batchGroups.get(b.medicineId).push(b);
  }

  cachedMergedRecords = medicines.map((med) => {
    const cat = catMap.get(med.categoryId);
    const price = priceMap.get(med.medicineId) || {
      mrp: 0,
      consumerSellingPrice: 0,
      ptr: 0,
      ptc: 0,
      discountPercent: 0
    };
    const stock = aggregateMedicineStock(batchGroups.get(med.medicineId) || []);
    const computedStatus = !med.isAvailable ? STOCK_STATUS.OUT_OF_STOCK : stock.stockStatus;

    return {
      ...med,
      categoryName: cat ? cat.name : 'General',
      categorySlug: cat ? cat.slug : 'general',
      mrp: price.mrp,
      consumerSellingPrice: price.consumerSellingPrice,
      ptr: price.ptr,
      ptc: price.ptc,
      discountPercent: price.discountPercent,
      qty: stock.totalQty,
      stockStatus: computedStatus,
      batchNo: stock.primaryBatchNo,
      expiryDate: stock.nearestExpiry,
      expiryBucket: stock.expiryBucket,
      daysUntilExpiry: stock.daysUntilExpiry,
      rackLocation: stock.rackLocation,
      batches: stock.batches
    };
  });

  return cachedMergedRecords;
}

function getIndexAndFilter() {
  const merged = buildMergedAdminRecords();
  if (!cachedSearchIndex) cachedSearchIndex = createSearchIndex(merged);
  if (!cachedFilterEngine) cachedFilterEngine = createFilterEngine(merged);
  return { merged, searchIndex: cachedSearchIndex, filterEngine: cachedFilterEngine };
}

/**
 * LLD Public Field Guard:
 * Explicitly strips internal pharmacy fields (qty, batchNo, expiryDate, ptr, ptc, etc.)
 * unless the admin setting publicExposeStockQty is explicitly enabled.
 */
export function toPublicMedicineRecord(adminRecord) {
  if (!adminRecord) return null;
  const settings = storageAdapter.getItems(ENTITIES.SETTINGS, {});
  const exposeQty = Boolean(settings.publicExposeStockQty);
  const copy = { ...adminRecord };
  delete copy.batches;

  for (const field of PUBLIC_STRIPPED_MEDICINE_FIELDS) {
    if (exposeQty && field === 'qty') continue;
    delete copy[field];
  }
  return copy;
}

export const medicineService = {
  // Categories
  listCategories({ publicOnly = false } = {}) {
    const categories = storageAdapter.getItems(ENTITIES.CATEGORIES, []);
    const meds = storageAdapter.getItems(ENTITIES.MEDICINES, []);
    const countMap = new Map();
    for (const m of meds) {
      countMap.set(m.categoryId, (countMap.get(m.categoryId) || 0) + 1);
    }

    return [...categories]
      .filter((c) => (!publicOnly ? true : c.visible !== false))
      .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99))
      .map((c) => ({
        ...c,
        liveSkuCount: countMap.get(c.categoryId) || 0
      }));
  },

  createCategory(payload) {
    const name = String(payload.name || '').trim();
    const item = {
      categoryId: `cat_${Date.now()}`,
      name,
      slug: payload.slug || slugify(name),
      accentToken: payload.accentToken || 'stone-surface',
      description: payload.description || '',
      displaySkuCount: Number(payload.displaySkuCount) || 0,
      featuredOnHome: Boolean(payload.featuredOnHome),
      sortOrder: Number(payload.sortOrder) || 99,
      visible: payload.visible !== false
    };
    const res = storageAdapter.updateItems(
      ENTITIES.CATEGORIES,
      (prev) => [...prev, item],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Categories',
        action: 'CREATE',
        entityId: item.categoryId,
        summary: `Created category "${item.name}"`
      });
    }
    return { ok: res.ok, data: item };
  },

  updateCategory(categoryId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.CATEGORIES,
      (prev) =>
        prev.map((c) => {
          if (c.categoryId !== categoryId) return c;
          updated = { ...c, ...patch };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Categories',
        action: 'UPDATE',
        entityId: categoryId,
        summary: `Updated category "${updated.name}"`
      });
    }
    return { ok: res.ok, data: updated };
  },

  removeCategory(categoryId) {
    const res = storageAdapter.updateItems(
      ENTITIES.CATEGORIES,
      (prev) => prev.filter((c) => c.categoryId !== categoryId),
      [],
      'DELETE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Categories',
        action: 'DELETE',
        entityId: categoryId,
        summary: `Deleted category ${categoryId}`
      });
    }
    return { ok: res.ok };
  },

  // Medicines (Admin & Public views)
  listAdminMedicines() {
    return buildMergedAdminRecords();
  },

  listPublicMedicines() {
    return buildMergedAdminRecords()
      .filter((m) => m.publicVisible !== false)
      .map(toPublicMedicineRecord);
  },

  getPublicMedicineView(medicineId) {
    const found = buildMergedAdminRecords().find(
      (m) => m.medicineId === medicineId && m.publicVisible !== false
    );
    return toPublicMedicineRecord(found);
  },

  getAdminMedicineView(medicineId) {
    return buildMergedAdminRecords().find((m) => m.medicineId === medicineId) || null;
  },

  getSubstitutes(medicineId) {
    const all = buildMergedAdminRecords();
    const target = all.find((m) => m.medicineId === medicineId);
    if (!target) return [];
    const subSet = new Set(target.substituteIds || []);
    return all
      .filter(
        (m) =>
          m.medicineId !== medicineId &&
          m.publicVisible !== false &&
          (subSet.has(m.medicineId) ||
            m.genericName.toLowerCase() === target.genericName.toLowerCase())
      )
      .map(toPublicMedicineRecord);
  },

  searchAndFilter({ query = '', filters = {}, sortBy = 'STOCK_FIRST', publicOnly = true } = {}) {
    const { searchIndex, filterEngine } = getIndexAndFilter();
    const queryIds = query && query.trim() ? searchIndex.query(query) : null;
    let results = filterEngine.filter(filters, queryIds);

    if (publicOnly) {
      results = results.filter((m) => m.publicVisible !== false);
    }

    const stockOrder = {
      [STOCK_STATUS.IN_STOCK]: 0,
      [STOCK_STATUS.LOW_STOCK]: 1,
      [STOCK_STATUS.OUT_OF_STOCK]: 2
    };

    const sorted = [...results].sort((a, b) => {
      if (sortBy === 'PRICE_ASC') return (a.mrp || 0) - (b.mrp || 0);
      if (sortBy === 'PRICE_DESC') return (b.mrp || 0) - (a.mrp || 0);
      if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name);
      const diff = (stockOrder[a.stockStatus] ?? 3) - (stockOrder[b.stockStatus] ?? 3);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });

    return publicOnly ? sorted.map(toPublicMedicineRecord) : sorted;
  },

  getFacetCounts() {
    const { filterEngine } = getIndexAndFilter();
    return {
      categoryId: filterEngine.getFacetCounts('categoryId'),
      schedule: filterEngine.getFacetCounts('schedule'),
      dosageForm: filterEngine.getFacetCounts('dosageForm'),
      storageType: filterEngine.getFacetCounts('storageType'),
      stockStatus: filterEngine.getFacetCounts('stockStatus'),
      manufacturer: filterEngine.getFacetCounts('manufacturer')
    };
  },

  createMedicine(payload) {
    const medicineId = payload.medicineId || `med_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const now = new Date().toISOString();
    const medRecord = {
      medicineId,
      categoryId: payload.categoryId || 'cat_otc',
      name: payload.name,
      brandName: payload.brandName || payload.name.split(' ')[0],
      genericName: payload.genericName || '',
      manufacturer: payload.manufacturer || 'Authorized Distributor',
      strength: payload.strength || '',
      dosageForm: payload.dosageForm || 'Tablet',
      packSize: payload.packSize || 'Strip of 10',
      schedule: payload.schedule || 'OTC',
      storageType: payload.storageType || 'ROOM',
      storageInstructions: payload.storageInstructions || 'Store below 25C in a dry place.',
      imageUrl: payload.imageUrl || '/images/med_augmentin.jpg',
      featured: Boolean(payload.featured),
      isAvailable: payload.isAvailable !== false,
      publicVisible: payload.publicVisible !== false,
      overview: payload.overview || '',
      dosageGuidance: payload.dosageGuidance || '',
      safetyWarnings: payload.safetyWarnings || '',
      substituteIds: payload.substituteIds || [],
      updatedAt: now
    };

    const mrp = Number(payload.mrp) || 100;
    const selling = Number(payload.consumerSellingPrice) || mrp;
    const priceRecord = {
      medicineId,
      mrp,
      consumerSellingPrice: Math.min(selling, mrp),
      ptr: Number(payload.ptr) || Math.round(mrp * 0.72 * 100) / 100,
      ptc: Number(payload.ptc) || Math.round(mrp * 0.85 * 100) / 100,
      discountPercent: mrp > 0 ? Math.round(((mrp - Math.min(selling, mrp)) / mrp) * 10000) / 100 : 0,
      manufacturerPriceListUrl: '',
      lastUpdatedAt: now
    };

    const batchRecord = {
      batchId: `bat_${Date.now()}`,
      medicineId,
      branchId: 'branch_gk2',
      batchNo: payload.batchNo || `B-${String(Date.now()).slice(-5)}`,
      rackLocation: payload.rackLocation || 'Shelf A-01',
      qty: Number(payload.qty) || 0,
      reorderLevel: Number(payload.reorderLevel) || 15,
      expiryDate: payload.expiryDate || '2027-12-31',
      lastUpdatedAt: now
    };

    const res = storageAdapter.batch([
      {
        entity: ENTITIES.MEDICINES,
        items: [medRecord, ...storageAdapter.getItems(ENTITIES.MEDICINES, [])],
        action: 'CREATE'
      },
      {
        entity: ENTITIES.PRICING,
        items: [priceRecord, ...storageAdapter.getItems(ENTITIES.PRICING, [])],
        action: 'CREATE'
      },
      {
        entity: ENTITIES.BATCHES,
        items: [batchRecord, ...storageAdapter.getItems(ENTITIES.BATCHES, [])],
        action: 'CREATE'
      }
    ]);

    if (res.ok) {
      invalidateCatalogCache();
      auditService.log({
        module: 'Medicines',
        action: 'CREATE',
        entityId: medicineId,
        summary: `Added medicine "${medRecord.name}" (${medRecord.strength})`
      });
    }
    return { ok: res.ok, data: this.getAdminMedicineView(medicineId) };
  },

  updateMedicine(medicineId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.MEDICINES,
      (prev) =>
        prev.map((m) => {
          if (m.medicineId !== medicineId) return m;
          updated = { ...m, ...patch, updatedAt: new Date().toISOString() };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      invalidateCatalogCache();
      auditService.log({
        module: 'Medicines',
        action: 'UPDATE',
        entityId: medicineId,
        summary: `Updated medicine "${updated.name}"`
      });
    }
    return { ok: res.ok, data: this.getAdminMedicineView(medicineId) };
  },

  removeMedicine(medicineId) {
    const target = this.getAdminMedicineView(medicineId);
    const res = storageAdapter.batch([
      {
        entity: ENTITIES.MEDICINES,
        items: storageAdapter.getItems(ENTITIES.MEDICINES, []).filter((m) => m.medicineId !== medicineId),
        action: 'DELETE'
      },
      {
        entity: ENTITIES.BATCHES,
        items: storageAdapter.getItems(ENTITIES.BATCHES, []).filter((b) => b.medicineId !== medicineId),
        action: 'DELETE'
      },
      {
        entity: ENTITIES.PRICING,
        items: storageAdapter.getItems(ENTITIES.PRICING, []).filter((p) => p.medicineId !== medicineId),
        action: 'DELETE'
      }
    ]);
    if (res.ok && target) {
      invalidateCatalogCache();
      auditService.log({
        module: 'Medicines',
        action: 'DELETE',
        entityId: medicineId,
        summary: `Deleted medicine "${target.name}"`
      });
    }
    return { ok: res.ok };
  }
};
