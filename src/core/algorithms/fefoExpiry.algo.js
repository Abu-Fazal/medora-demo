import {
  DEMO_REFERENCE_DATE,
  EXPIRY_BUCKETS,
  EXPIRY_THRESHOLDS_DAYS,
  STOCK_STATUS
} from '../config/constants';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMidnight(dateLike) {
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export function getDaysUntilExpiry(expiryDate, referenceDate = DEMO_REFERENCE_DATE) {
  const expMs = toUtcMidnight(expiryDate);
  const refMs = toUtcMidnight(referenceDate);
  if (expMs === null || refMs === null) return 9999;
  return Math.ceil((expMs - refMs) / MS_PER_DAY);
}

export function classifyExpiryBucket(expiryDate, referenceDate = DEMO_REFERENCE_DATE) {
  const daysLeft = getDaysUntilExpiry(expiryDate, referenceDate);
  if (daysLeft < 0) return { bucket: EXPIRY_BUCKETS.EXPIRED, daysLeft };
  if (daysLeft <= EXPIRY_THRESHOLDS_DAYS.CRITICAL) {
    return { bucket: EXPIRY_BUCKETS.CRITICAL, daysLeft };
  }
  if (daysLeft <= EXPIRY_THRESHOLDS_DAYS.WARNING) {
    return { bucket: EXPIRY_BUCKETS.WARNING, daysLeft };
  }
  return { bucket: EXPIRY_BUCKETS.HEALTHY, daysLeft };
}

/**
 * FEFO (First Expired, First Out) sorting: ascending by expiryDate timestamp.
 */
export function sortBatchesFEFO(batches = [], referenceDate = DEMO_REFERENCE_DATE) {
  return [...batches]
    .map((batch) => {
      const { bucket, daysLeft } = classifyExpiryBucket(batch.expiryDate, referenceDate);
      const stockStatus = computeBatchStockStatus(batch.qty, batch.reorderLevel);
      return {
        ...batch,
        expiryBucket: bucket,
        daysUntilExpiry: daysLeft,
        stockStatus
      };
    })
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
}

export function computeBatchStockStatus(qty, reorderLevel = 10) {
  const count = Number(qty) || 0;
  const threshold = Number(reorderLevel) || 10;
  if (count <= 0) return STOCK_STATUS.OUT_OF_STOCK;
  if (count <= threshold) return STOCK_STATUS.LOW_STOCK;
  return STOCK_STATUS.IN_STOCK;
}

/**
 * Aggregates all batches for a single medicineId into unified stock summary.
 */
export function aggregateMedicineStock(batches = [], referenceDate = DEMO_REFERENCE_DATE) {
  const sorted = sortBatchesFEFO(batches, referenceDate);
  const usable = sorted.filter((b) => b.expiryBucket !== EXPIRY_BUCKETS.EXPIRED);
  const totalQty = usable.reduce((sum, b) => sum + (Number(b.qty) || 0), 0);
  const maxReorder = usable.reduce((max, b) => Math.max(max, Number(b.reorderLevel) || 10), 10);
  const primaryBatch = usable.find((b) => (Number(b.qty) || 0) > 0) || sorted[0] || null;

  return {
    totalQty,
    stockStatus: computeBatchStockStatus(totalQty, maxReorder),
    nearestExpiry: primaryBatch ? primaryBatch.expiryDate : null,
    expiryBucket: primaryBatch ? primaryBatch.expiryBucket : EXPIRY_BUCKETS.HEALTHY,
    daysUntilExpiry: primaryBatch ? primaryBatch.daysUntilExpiry : 9999,
    primaryBatchNo: primaryBatch ? primaryBatch.batchNo : null,
    rackLocation: primaryBatch ? primaryBatch.rackLocation : null,
    batches: sorted
  };
}
