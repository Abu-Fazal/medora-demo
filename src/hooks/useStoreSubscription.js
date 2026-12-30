import { useEffect, useState } from 'react';
import { eventBus, STORE_UPDATED_EVENT } from '../core/storage/eventBus';

/**
 * Subscribes a React component to one or more service entities via eventBus.
 * Re-reads via the provided selector whenever those entities mutate (same-tab or cross-tab).
 */
export function useServiceData(entities, selector) {
  const [data, setData] = useState(() => selector());
  const entityKey = Array.isArray(entities) ? entities.join('|') : String(entities || '*');

  useEffect(() => {
    setData(selector());
    const watched = new Set(entityKey.split('|'));
    const unsubscribe = eventBus.on(STORE_UPDATED_EVENT, ({ entity }) => {
      if (entity === '*' || watched.has('*') || watched.has(entity)) {
        setData(selector());
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityKey]);

  return data;
}
