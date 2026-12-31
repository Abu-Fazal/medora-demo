import { ENTITIES, EXPIRY_BUCKETS, STOCK_STATUS } from '../core/config/constants';
import { sortBatchesFEFO } from '../core/algorithms/fefoExpiry.algo';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import { medicineService } from './medicine.service';
import { storeService } from './store.service';
import '../data/seedData';

export const inventoryService = {
  listBatches({ branchId = 'ALL' } = {}) {
    const rawBatches = storageAdapter.getItems(ENTITIES.BATCHES, []);
    const batches =
      !branchId || branchId === 'ALL'
        ? rawBatches
        : rawBatches.filter((b) => (b.branchId || 'branch_gk2') === branchId);
    const meds = storageAdapter.getItems(ENTITIES.MEDICINES, []);
    const medMap = new Map(meds.map((m) => [m.medicineId, m]));

    return sortBatchesFEFO(batches).map((b) => {
      const med = medMap.get(b.medicineId);
      return {
        ...b,
        branchId: b.branchId || 'branch_gk2',
        medicineName: med ? med.name : b.medicineId,
        strength: med ? med.strength : '',
        dosageForm: med ? med.dosageForm : '',
        packSize: med ? med.packSize : '',
        storageType: med ? med.storageType : 'ROOM'
      };
    });
  },

  getSummaryCounts({ branchId = 'ALL' } = {}) {
    const all = this.listBatches({ branchId });
    return {
      total: all.length,
      inStock: all.filter((b) => b.stockStatus === STOCK_STATUS.IN_STOCK).length,
      lowStock: all.filter((b) => b.stockStatus === STOCK_STATUS.LOW_STOCK).length,
      expiring30: all.filter(
        (b) => b.expiryBucket === EXPIRY_BUCKETS.CRITICAL || b.expiryBucket === EXPIRY_BUCKETS.EXPIRED
      ).length,
      outOfStock: all.filter((b) => b.stockStatus === STOCK_STATUS.OUT_OF_STOCK).length
    };
  },

  createBatch(payload) {
    const batch = {
      batchId: `bat_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      branchId: storeService.getActiveBranch()?.branchId || 'branch_gk2',
      rackLocation: 'Shelf A-01',
      reorderLevel: 15,
      lastUpdatedAt: new Date().toISOString(),
      ...payload,
      qty: Math.max(0, Number(payload.qty) || 0)
    };
    const res = storageAdapter.updateItems(
      ENTITIES.BATCHES,
      (prev) => [batch, ...prev],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Inventory',
        action: 'CREATE',
        entityId: batch.batchId,
        summary: `Logged batch ${batch.batchNo} (qty ${batch.qty}, exp ${batch.expiryDate})`
      });
    }
    return { ok: res.ok, data: batch };
  },

  updateBatch(batchId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.BATCHES,
      (prev) =>
        prev.map((b) => {
          if (b.batchId !== batchId) return b;
          updated = {
            ...b,
            ...patch,
            qty: patch.qty !== undefined ? Math.max(0, Number(patch.qty) || 0) : b.qty,
            lastUpdatedAt: new Date().toISOString()
          };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Inventory',
        action: 'UPDATE',
        entityId: batchId,
        summary: `Updated batch ${updated.batchNo} (qty: ${updated.qty})`
      });
    }
    return { ok: res.ok, data: updated };
  },

  stepBatchQty(batchId, delta) {
    const batch = storageAdapter.getItems(ENTITIES.BATCHES, []).find((b) => b.batchId === batchId);
    if (!batch) return { ok: false };
    const nextQty = Math.max(0, (Number(batch.qty) || 0) + Number(delta || 0));
    return this.updateBatch(batchId, { qty: nextQty });
  },

  bulkUpdateBatches(batchIds = [], { qty, expiryDate, setOutOfStock } = {}) {
    const idSet = new Set(batchIds);
    const now = new Date().toISOString();
    const res = storageAdapter.updateItems(
      ENTITIES.BATCHES,
      (prev) =>
        prev.map((b) => {
          if (!idSet.has(b.batchId)) return b;
          const next = { ...b, lastUpdatedAt: now };
          if (setOutOfStock) next.qty = 0;
          else if (qty !== undefined && qty !== '') next.qty = Math.max(0, Number(qty) || 0);
          if (expiryDate) next.expiryDate = expiryDate;
          return next;
        }),
      [],
      'BULK_UPDATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Inventory',
        action: 'UPDATE',
        entityId: 'bulk',
        summary: `Applied bulk stock update across ${idSet.size} batches`
      });
    }
    return { ok: res.ok, count: idSet.size };
  },

  removeBatch(batchId) {
    const target = storageAdapter.getItems(ENTITIES.BATCHES, []).find((b) => b.batchId === batchId);
    const res = storageAdapter.updateItems(
      ENTITIES.BATCHES,
      (prev) => prev.filter((b) => b.batchId !== batchId),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Inventory',
        action: 'DELETE',
        entityId: batchId,
        summary: `Removed batch ${target.batchNo}`
      });
    }
    return { ok: res.ok };
  },

  markWeeklyAuditDone() {
    const today = new Date().toISOString().slice(0, 10);
    return storeService.updateSettings(
      { weeklyAuditStatus: 'COMPLETED', weeklyLastUpdated: today },
      `Weekly stock audit marked Completed (${today})`
    );
  },

  importCsvRows(validRows = []) {
    const categories = medicineService.listCategories();
    const slugMap = new Map(categories.map((c) => [c.slug, c.categoryId]));
    let importedCount = 0;

    for (const row of validRows) {
      const categoryId = slugMap.get(row.categorySlug) || 'cat_otc';
      const res = medicineService.createMedicine({
        ...row,
        categoryId
      });
      if (res.ok) importedCount++;
    }

    if (importedCount > 0) {
      auditService.log({
        module: 'Inventory',
        action: 'IMPORT',
        entityId: 'csv_import',
        summary: `Imported ${importedCount} verified rows via CSV bulk importer`
      });
    }
    return { ok: true, importedCount };
  }
};
