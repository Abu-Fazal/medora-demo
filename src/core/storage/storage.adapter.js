import { SCHEMA_VERSION, STORAGE_PREFIX } from '../config/constants';
import { eventBus, QUOTA_WARNING_EVENT, STORE_UPDATED_EVENT } from './eventBus';

// In-memory mirror cache for O(1) repeated reads without repeated JSON.parse
const memoryCache = new Map();
const seedRegistry = new Map();

function storageKey(entity) {
  return `${STORAGE_PREFIX}${entity}`;
}

function deepClone(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function createEnvelope(items) {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    items
  };
}

function safeReadLocal(key) {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== SCHEMA_VERSION) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function safeWriteLocal(key, envelope) {
  if (typeof window === 'undefined' || !window.localStorage) return { ok: true };
  try {
    window.localStorage.setItem(key, JSON.stringify(envelope));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22;
    if (isQuota) {
      eventBus.emit(QUOTA_WARNING_EVENT, {
        key,
        message: 'Browser storage quota reached. Export a backup or clear old activity logs in Settings.'
      });
    }
    return { ok: false, error: err, isQuota };
  }
}

// Invalidate local memory mirror on external tab updates
if (typeof window !== 'undefined') {
  eventBus.on(STORE_UPDATED_EVENT, ({ entity, action }) => {
    if (action === 'EXTERNAL_SYNC' && entity) {
      memoryCache.delete(entity);
    }
  });
}

export const storageAdapter = {
  registerSeed(entity, seedData) {
    seedRegistry.set(entity, deepClone(seedData));
  },

  getEnvelope(entity, fallbackSeed = []) {
    if (memoryCache.has(entity)) {
      return deepClone(memoryCache.get(entity));
    }

    const key = storageKey(entity);
    const persisted = safeReadLocal(key);
    if (persisted) {
      memoryCache.set(entity, persisted);
      return deepClone(persisted);
    }

    const seed = seedRegistry.has(entity) ? seedRegistry.get(entity) : fallbackSeed;
    const envelope = createEnvelope(deepClone(seed));
    memoryCache.set(entity, envelope);
    safeWriteLocal(key, envelope);
    return deepClone(envelope);
  },

  getItems(entity, fallbackSeed = []) {
    return this.getEnvelope(entity, fallbackSeed).items;
  },

  setItems(entity, items, action = 'UPDATE') {
    const envelope = createEnvelope(deepClone(items));
    const key = storageKey(entity);
    const result = safeWriteLocal(key, envelope);
    if (!result.ok) {
      return result;
    }
    memoryCache.set(entity, envelope);
    eventBus.emit(STORE_UPDATED_EVENT, {
      entity,
      action,
      updatedAt: envelope.updatedAt
    });
    return { ok: true, envelope: deepClone(envelope) };
  },

  updateItems(entity, updater, fallbackSeed = [], action = 'UPDATE') {
    const current = this.getItems(entity, fallbackSeed);
    const next = updater(current);
    return this.setItems(entity, next, action);
  },

  batch(entries) {
    const backups = [];
    for (const { entity } of entries) {
      const prev = memoryCache.get(entity) || safeReadLocal(storageKey(entity));
      backups.push({ entity, prev });
    }

    for (const { entity, items, action = 'BATCH_UPDATE' } of entries) {
      const res = this.setItems(entity, items, action);
      if (!res.ok) {
        // Rollback previous entries on failure
        for (const b of backups) {
          if (b.prev) {
            memoryCache.set(b.entity, b.prev);
            safeWriteLocal(storageKey(b.entity), b.prev);
          }
        }
        return res;
      }
    }
    return { ok: true };
  },

  resetEntity(entity) {
    const seed = seedRegistry.has(entity) ? seedRegistry.get(entity) : [];
    return this.setItems(entity, deepClone(seed), 'RESET');
  },

  resetAll() {
    for (const [entity, seed] of seedRegistry.entries()) {
      this.setItems(entity, deepClone(seed), 'RESET');
    }
    eventBus.emit(STORE_UPDATED_EVENT, {
      entity: '*',
      action: 'RESET_ALL',
      updatedAt: new Date().toISOString()
    });
    return { ok: true };
  },

  exportSnapshot() {
    const entities = {};
    for (const entity of seedRegistry.keys()) {
      entities[entity] = this.getEnvelope(entity);
    }
    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      app: 'medora-demo',
      entities
    };
  },

  importSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== 'object' || !snapshot.entities) {
      return { ok: false, error: 'Invalid backup snapshot format.' };
    }
    if (snapshot.schemaVersion !== SCHEMA_VERSION) {
      return { ok: false, error: `Unsupported schema version: ${snapshot.schemaVersion}` };
    }
    const batchEntries = [];
    for (const [entity, envelope] of Object.entries(snapshot.entities)) {
      if (!seedRegistry.has(entity)) continue;
      if (!envelope || !('items' in envelope)) continue;
      batchEntries.push({ entity, items: envelope.items, action: 'IMPORT' });
    }
    return this.batch(batchEntries);
  },

  estimateUsageBytes() {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        const val = window.localStorage.getItem(k) || '';
        total += (k.length + val.length) * 2;
      }
    }
    return total;
  }
};
