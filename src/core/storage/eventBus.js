import { STORAGE_PREFIX } from '../config/constants';

export const STORE_UPDATED_EVENT = 'store:updated';
export const QUOTA_WARNING_EVENT = 'store:quota-warning';

const listeners = new Map();

export const eventBus = {
  on(eventName, handler) {
    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }
    listeners.get(eventName).add(handler);
    return () => {
      listeners.get(eventName)?.delete(handler);
    };
  },

  once(eventName, handler) {
    const off = this.on(eventName, (payload) => {
      off();
      handler(payload);
    });
    return off;
  },

  emit(eventName, payload) {
    const set = listeners.get(eventName);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[eventBus] Listener error on "${eventName}":`, err);
      }
    }
  }
};

// Cross-tab live sync: when Admin modifies localStorage in another tab,
// Public views subscribed to that entity refresh automatically.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith(STORAGE_PREFIX)) return;
    const entity = e.key.slice(STORAGE_PREFIX.length);
    eventBus.emit(STORE_UPDATED_EVENT, {
      entity,
      action: 'EXTERNAL_SYNC',
      timestamp: new Date().toISOString()
    });
  });
}
