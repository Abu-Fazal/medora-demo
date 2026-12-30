/**
 * Inverted Index + Prefix Search Algorithm
 * Rebuilt only on catalog mutation. Queries intersect smallest Sets first in O(k).
 */

function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export class MedicineSearchIndex {
  constructor() {
    this.prefixMap = new Map();
    this.allIds = [];
  }

  build(medicines = []) {
    this.prefixMap.clear();
    this.allIds = [];

    for (const med of medicines) {
      const id = med.medicineId;
      if (!id) continue;
      this.allIds.push(id);

      const fields = [
        med.name,
        med.brandName,
        med.genericName,
        med.manufacturer,
        med.strength,
        med.dosageForm,
        med.categoryName
      ];

      const tokens = new Set();
      for (const f of fields) {
        for (const tok of tokenize(f)) {
          tokens.add(tok);
        }
      }

      for (const tok of tokens) {
        const maxLen = Math.min(tok.length, 16);
        for (let len = 1; len <= maxLen; len++) {
          const prefix = tok.slice(0, len);
          let bucket = this.prefixMap.get(prefix);
          if (!bucket) {
            bucket = new Set();
            this.prefixMap.set(prefix, bucket);
          }
          bucket.add(id);
        }
      }
    }
    return this;
  }

  query(rawQuery) {
    const terms = tokenize(rawQuery);
    if (terms.length === 0) {
      return new Set(this.allIds);
    }

    const sets = [];
    for (const term of terms) {
      const key = term.slice(0, 16);
      const match = this.prefixMap.get(key);
      if (!match || match.size === 0) {
        return new Set();
      }
      sets.push(match);
    }

    // Intersect smallest set first to minimize iterations
    sets.sort((a, b) => a.size - b.size);
    const result = new Set(sets[0]);
    for (let i = 1; i < sets.length; i++) {
      const nextSet = sets[i];
      for (const id of result) {
        if (!nextSet.has(id)) {
          result.delete(id);
        }
      }
      if (result.size === 0) break;
    }
    return result;
  }
}

export function createSearchIndex(medicines = []) {
  return new MedicineSearchIndex().build(medicines);
}
