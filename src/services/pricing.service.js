import { ENTITIES } from '../core/config/constants';
import {
  buildPricingDiffRecord,
  calculateEffectivePrice,
  validatePricingInput
} from '../core/algorithms/pricingDiff.algo';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const pricingService = {
  list() {
    const pricing = storageAdapter.getItems(ENTITIES.PRICING, []);
    const meds = storageAdapter.getItems(ENTITIES.MEDICINES, []);
    const medMap = new Map(meds.map((m) => [m.medicineId, m]));

    return pricing.map((p) => {
      const med = medMap.get(p.medicineId);
      return {
        ...p,
        medicineName: med ? med.name : p.medicineId,
        brandName: med ? med.brandName : '',
        manufacturer: med ? med.manufacturer : '',
        categoryId: med ? med.categoryId : ''
      };
    });
  },

  getByMedicineId(medicineId) {
    return this.list().find((p) => p.medicineId === medicineId) || null;
  },

  getHistory(medicineId = null) {
    const history = storageAdapter.getItems(ENTITIES.PRICE_HISTORY, []);
    if (!medicineId) return history;
    return history.filter((h) => h.medicineId === medicineId);
  },

  updatePrice(medicineId, input, { changedBy = 'Dr. R. K. Verma', reason = 'Manual pricing update' } = {}) {
    const check = validatePricingInput(input);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }

    const allPricing = storageAdapter.getItems(ENTITIES.PRICING, []);
    const prevRecord = allPricing.find((p) => p.medicineId === medicineId) || null;
    const now = new Date().toISOString();

    const nextRecord = {
      ...(prevRecord || { medicineId, manufacturerPriceListUrl: '' }),
      ...check.normalized,
      manufacturerPriceListUrl:
        input.manufacturerPriceListUrl !== undefined
          ? input.manufacturerPriceListUrl
          : prevRecord?.manufacturerPriceListUrl || '',
      lastUpdatedAt: now
    };

    const nextPricingList = prevRecord
      ? allPricing.map((p) => (p.medicineId === medicineId ? nextRecord : p))
      : [nextRecord, ...allPricing];

    const diffRecord = buildPricingDiffRecord({
      medicineId,
      previous: prevRecord,
      next: nextRecord,
      changedBy,
      reason
    });

    const batchEntries = [{ entity: ENTITIES.PRICING, items: nextPricingList, action: 'UPDATE' }];
    if (diffRecord) {
      const prevHistory = storageAdapter.getItems(ENTITIES.PRICE_HISTORY, []);
      batchEntries.push({
        entity: ENTITIES.PRICE_HISTORY,
        items: [diffRecord, ...prevHistory],
        action: 'CREATE'
      });
    }

    const res = storageAdapter.batch(batchEntries);
    if (res.ok && diffRecord) {
      auditService.log({
        actor: changedBy,
        module: 'Pricing',
        action: 'UPDATE',
        entityId: medicineId,
        summary: `Updated selling price from Rs ${diffRecord.oldSelling} to Rs ${diffRecord.newSelling} (${reason})`
      });
    }
    return { ok: res.ok, data: nextRecord, diff: diffRecord };
  },

  applyBulkDiscount({ categoryId = 'ALL', discountPercent = 10, reason = 'Bulk discount rule' }) {
    const disc = Number(discountPercent);
    if (Number.isNaN(disc) || disc < 0 || disc > 90) {
      return { ok: false, error: 'Discount percent must be between 0% and 90%.' };
    }

    const items = this.list().filter((p) => categoryId === 'ALL' || p.categoryId === categoryId);
    let updatedCount = 0;

    for (const item of items) {
      const newSelling = calculateEffectivePrice(item.mrp, disc);
      const res = this.updatePrice(
        item.medicineId,
        {
          mrp: item.mrp,
          consumerSellingPrice: newSelling,
          ptr: item.ptr,
          ptc: item.ptc,
          discountPercent: disc
        },
        { reason }
      );
      if (res.ok) updatedCount++;
    }
    return { ok: true, updatedCount };
  }
};
