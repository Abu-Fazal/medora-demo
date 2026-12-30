import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const backupService = {
  exportSnapshot() {
    const snapshot = storageAdapter.exportSnapshot();
    auditService.log({
      module: 'Backup & Data',
      action: 'EXPORT',
      entityId: 'snapshot',
      summary: 'Exported full JSON demo backup snapshot'
    });
    return snapshot;
  },

  importSnapshot(snapshot) {
    const res = storageAdapter.importSnapshot(snapshot);
    if (res.ok) {
      auditService.log({
        module: 'Backup & Data',
        action: 'IMPORT',
        entityId: 'snapshot',
        summary: 'Restored workspace state from JSON backup snapshot'
      });
    }
    return res;
  },

  resetDemoData() {
    const res = storageAdapter.resetAll();
    if (res.ok) {
      auditService.log({
        module: 'Backup & Data',
        action: 'RESET',
        entityId: '*',
        summary: 'Reset all demo data back to initial Medora seed state'
      });
    }
    return res;
  },

  getStorageStats() {
    return {
      usedBytes: storageAdapter.estimateUsageBytes(),
      approxLimitBytes: 5 * 1024 * 1024
    };
  }
};
