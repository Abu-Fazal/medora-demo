import { AUDIT_LOG_CAP, ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import '../data/seedData';

export const auditService = {
  list(limit = 100) {
    const logs = storageAdapter.getItems(ENTITIES.AUDIT_LOGS, []);
    return logs.slice(0, limit);
  },

  log({ actor = 'Dr. R. K. Verma', role = 'SUPER_ADMIN', module = 'System', action = 'UPDATE', entityId = '', summary = '' }) {
    const entry = {
      logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      actor,
      role,
      module,
      action,
      entityId,
      summary,
      timestamp: new Date().toISOString()
    };

    storageAdapter.updateItems(
      ENTITIES.AUDIT_LOGS,
      (prev) => [entry, ...(Array.isArray(prev) ? prev : [])].slice(0, AUDIT_LOG_CAP),
      [],
      'CREATE'
    );
    return entry;
  },

  clearOld(keepLatest = 50) {
    return storageAdapter.updateItems(
      ENTITIES.AUDIT_LOGS,
      (prev) => (Array.isArray(prev) ? prev.slice(0, keepLatest) : []),
      [],
      'PRUNE'
    );
  }
};
