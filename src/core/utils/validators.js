const PHONE_RE = /^\+?[\d\s-]{10,16}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const LICENCE_RE = /^[A-Z0-9/\-]{6,32}$/i;

export function isValidPhone(phone) {
  return PHONE_RE.test(String(phone || '').trim());
}

export function isValidEmail(email) {
  return EMAIL_RE.test(String(email || '').trim());
}

export function isValidGSTIN(gstin) {
  return GSTIN_RE.test(String(gstin || '').trim().toUpperCase());
}

export function isValidLicenceNumber(number) {
  return LICENCE_RE.test(String(number || '').trim());
}

export function isValidUrl(url) {
  try {
    const parsed = new URL(String(url || '').trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Dry-run validator for CSV bulk medicine/stock import rows.
 */
export function validateMedicineCsvRows(rows = []) {
  const validRows = [];
  const errorRows = [];

  rows.forEach((row, index) => {
    const rowNum = index + 2; // 1-indexed + header row
    const errors = [];
    const name = String(row.name || row.medicineName || '').trim();
    const genericName = String(row.genericName || row.salt || '').trim();
    const strength = String(row.strength || '').trim();
    const mrp = Number(row.mrp);
    const qty = row.qty !== undefined && row.qty !== '' ? Number(row.qty) : 0;

    if (!name) errors.push('Missing medicine name');
    if (!genericName) errors.push('Missing generic/salt composition');
    if (!strength) errors.push('Missing strength');
    if (Number.isNaN(mrp) || mrp <= 0) errors.push('Invalid MRP');
    if (Number.isNaN(qty) || qty < 0) errors.push('Invalid stock qty');

    if (errors.length) {
      errorRows.push({ rowNum, row, errors });
    } else {
      validRows.push({
        rowNum,
        name,
        brandName: String(row.brandName || name.split(' ')[0]).trim(),
        genericName,
        manufacturer: String(row.manufacturer || 'Authorized Distributor').trim(),
        strength,
        dosageForm: String(row.dosageForm || 'Tablet').trim(),
        packSize: String(row.packSize || 'Strip of 10').trim(),
        schedule: ['OTC', 'H', 'H1'].includes(String(row.schedule || '').toUpperCase())
          ? String(row.schedule).toUpperCase()
          : 'OTC',
        storageType: String(row.storageType || 'ROOM').toUpperCase() === 'COLD' ? 'COLD' : 'ROOM',
        categorySlug: String(row.categorySlug || 'everyday-otc').trim(),
        mrp,
        consumerSellingPrice:
          row.consumerSellingPrice && Number(row.consumerSellingPrice) <= mrp
            ? Number(row.consumerSellingPrice)
            : mrp,
        qty,
        batchNo: String(row.batchNo || `CSV-${rowNum}`).trim(),
        expiryDate: String(row.expiryDate || '2027-12-31').trim()
      });
    }
  });

  return {
    total: rows.length,
    validCount: validRows.length,
    errorCount: errorRows.length,
    validRows,
    errorRows
  };
}
