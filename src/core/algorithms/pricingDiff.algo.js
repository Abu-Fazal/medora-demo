/**
 * Immutable Pricing Diff Engine
 * Validates MRP, Consumer Selling Price, PTR, PTC, Discount and emits immutable diff snapshots.
 */

export function round2(val) {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

export function calculateEffectivePrice(baseMrp, discountPercent = 0) {
  const mrp = Number(baseMrp);
  const disc = Number(discountPercent) || 0;
  if (Number.isNaN(mrp) || mrp < 0) return 0;
  return round2(mrp * (1 - disc / 100));
}

export function calculateDiscountPercent(mrp, sellingPrice) {
  const m = Number(mrp);
  const s = Number(sellingPrice);
  if (!m || m <= 0 || Number.isNaN(s)) return 0;
  return round2(((m - s) / m) * 100);
}

export function validatePricingInput({ mrp, consumerSellingPrice, ptr, ptc, discountPercent }) {
  const errors = [];
  const nMrp = Number(mrp);
  const nSelling = Number(consumerSellingPrice);
  const nPtr = ptr !== undefined ? Number(ptr) : 0;
  const nPtc = ptc !== undefined ? Number(ptc) : 0;
  const nDiscount = discountPercent !== undefined ? Number(discountPercent) : calculateDiscountPercent(nMrp, nSelling);

  if (Number.isNaN(nMrp) || nMrp <= 0) {
    errors.push('MRP must be greater than 0.');
  }
  if (Number.isNaN(nSelling) || nSelling <= 0) {
    errors.push('Consumer selling price must be greater than 0.');
  }
  if (!Number.isNaN(nMrp) && !Number.isNaN(nSelling) && nSelling > nMrp) {
    errors.push('Consumer selling price cannot exceed MRP.');
  }
  if (Number.isNaN(nDiscount) || nDiscount < 0 || nDiscount > 90) {
    errors.push('Discount percent must be between 0% and 90%.');
  }
  if (Number.isNaN(nPtr) || nPtr < 0) {
    errors.push('PTR (Purchase Price) cannot be negative.');
  }
  if (Number.isNaN(nPtc) || nPtc < 0) {
    errors.push('PTC (Patient Price) cannot be negative.');
  }

  return {
    valid: errors.length === 0,
    errors,
    normalized: {
      mrp: round2(nMrp),
      consumerSellingPrice: round2(nSelling),
      ptr: round2(nPtr),
      ptc: round2(nPtc),
      discountPercent: round2(nDiscount)
    }
  };
}

export function buildPricingDiffRecord({
  medicineId,
  previous,
  next,
  changedBy = 'Dr. R. K. Verma',
  reason = 'Manual pricing update'
}) {
  const changed =
    !previous ||
    round2(previous.mrp) !== round2(next.mrp) ||
    round2(previous.consumerSellingPrice) !== round2(next.consumerSellingPrice) ||
    round2(previous.ptr) !== round2(next.ptr) ||
    round2(previous.ptc) !== round2(next.ptc);

  if (!changed) return null;

  return Object.freeze({
    historyId: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    medicineId,
    oldMrp: previous ? round2(previous.mrp) : round2(next.mrp),
    newMrp: round2(next.mrp),
    oldSelling: previous ? round2(previous.consumerSellingPrice) : round2(next.consumerSellingPrice),
    newSelling: round2(next.consumerSellingPrice),
    oldPtr: previous ? round2(previous.ptr) : round2(next.ptr),
    newPtr: round2(next.ptr),
    oldPtc: previous ? round2(previous.ptc) : round2(next.ptc),
    newPtc: round2(next.ptc),
    changedBy,
    reason,
    changedAt: new Date().toISOString()
  });
}
