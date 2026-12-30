/**
 * Set-Based Multi-Facet Intersection Filter Engine
 * Pre-builds lookup maps by facet and intersects smallest cardinality Sets first.
 */

export class FacetFilterEngine {
  constructor() {
    this.facets = {
      categoryId: new Map(),
      schedule: new Map(),
      dosageForm: new Map(),
      storageType: new Map(),
      stockStatus: new Map(),
      manufacturer: new Map(),
      isAvailable: new Map()
    };
    this.itemMap = new Map();
    this.allIds = new Set();
  }

  build(items = []) {
    for (const map of Object.values(this.facets)) {
      map.clear();
    }
    this.itemMap.clear();
    this.allIds.clear();

    for (const item of items) {
      const id = item.medicineId;
      if (!id) continue;
      this.itemMap.set(id, item);
      this.allIds.add(id);

      this._add('categoryId', item.categoryId, id);
      this._add('schedule', item.schedule, id);
      this._add('dosageForm', item.dosageForm, id);
      this._add('storageType', item.storageType, id);
      this._add('stockStatus', item.stockStatus, id);
      this._add('manufacturer', item.manufacturer, id);
      this._add('isAvailable', String(Boolean(item.isAvailable)), id);
    }
    return this;
  }

  _add(facetName, rawVal, id) {
    if (rawVal === undefined || rawVal === null || rawVal === '') return;
    const key = String(rawVal).toLowerCase();
    const map = this.facets[facetName];
    let set = map.get(key);
    if (!set) {
      set = new Set();
      map.set(key, set);
    }
    set.add(id);
  }

  _unionForFacet(facetName, values) {
    const map = this.facets[facetName];
    const union = new Set();
    for (const val of values) {
      const bucket = map.get(String(val).toLowerCase());
      if (!bucket) continue;
      for (const id of bucket) {
        union.add(id);
      }
    }
    return union;
  }

  filter(activeFilters = {}, candidateIdSet = null) {
    const setsToIntersect = [];
    if (candidateIdSet instanceof Set) {
      setsToIntersect.push(candidateIdSet);
    }

    for (const [facetName, rawSelection] of Object.entries(activeFilters)) {
      if (!this.facets[facetName]) continue;
      const values = Array.isArray(rawSelection)
        ? rawSelection.filter((v) => v !== undefined && v !== null && v !== '' && v !== 'ALL')
        : rawSelection && rawSelection !== 'ALL'
          ? [rawSelection]
          : [];
      if (values.length === 0) continue;

      const facetUnion = this._unionForFacet(facetName, values);
      if (facetUnion.size === 0) {
        return [];
      }
      setsToIntersect.push(facetUnion);
    }

    if (setsToIntersect.length === 0) {
      return [...this.itemMap.values()];
    }

    // Intersect smallest cardinality set first
    setsToIntersect.sort((a, b) => a.size - b.size);
    const resultIds = new Set(setsToIntersect[0]);
    for (let i = 1; i < setsToIntersect.length; i++) {
      const next = setsToIntersect[i];
      for (const id of resultIds) {
        if (!next.has(id)) {
          resultIds.delete(id);
        }
      }
      if (resultIds.size === 0) return [];
    }

    const out = [];
    for (const id of resultIds) {
      const item = this.itemMap.get(id);
      if (item) out.push(item);
    }
    return out;
  }

  getFacetCounts(facetName) {
    const map = this.facets[facetName];
    if (!map) return {};
    const counts = {};
    for (const [key, set] of map.entries()) {
      counts[key] = set.size;
    }
    return counts;
  }
}

export function createFilterEngine(items = []) {
  return new FacetFilterEngine().build(items);
}
