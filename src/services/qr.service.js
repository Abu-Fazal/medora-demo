import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const qrService = {
  getState() {
    return storageAdapter.getItems(ENTITIES.QR_CODES, {
      activeConfig: {},
      items: [],
      dailyScans: []
    });
  },

  getActiveConfig() {
    return this.getState().activeConfig || {};
  },

  listHistory() {
    return this.getState().items || [];
  },

  getDailyScans() {
    return this.getState().dailyScans || [];
  },

  getAnalyticsSummary() {
    const state = this.getState();
    const items = state.items || [];
    const totalScans = items.reduce((s, item) => s + (Number(item.scanCount) || 0), 0);
    const daily = state.dailyScans || [];
    const thisWeek = daily.slice(-7).reduce((s, d) => s + (Number(d.scans) || 0), 0);
    const top = [...items].sort((a, b) => (b.scanCount || 0) - (a.scanCount || 0))[0] || null;
    return {
      totalScans,
      thisWeek,
      topItem: top,
      activePrints: items.length
    };
  },

  updateConfig(patch) {
    const state = this.getState();
    const nextConfig = { ...(state.activeConfig || {}), ...patch };
    const nextState = { ...state, activeConfig: nextConfig };
    const res = storageAdapter.setItems(ENTITIES.QR_CODES, nextState, 'UPDATE');
    if (res.ok) {
      auditService.log({
        module: 'QR Code',
        action: 'UPDATE',
        entityId: nextConfig.qrId || 'active',
        summary: `Updated Counter QR destination to ${nextConfig.targetUrl}`
      });
    }
    return { ok: res.ok, data: nextConfig };
  },

  regenerateQr() {
    const state = this.getState();
    const currentVersion = Number.parseFloat(state.activeConfig?.version || '2.4');
    const nextVersion = (currentVersion + 0.1).toFixed(1);
    const nextConfig = {
      ...(state.activeConfig || {}),
      version: nextVersion,
      regeneratedAt: new Date().toISOString()
    };
    const nextState = { ...state, activeConfig: nextConfig };
    const res = storageAdapter.setItems(ENTITIES.QR_CODES, nextState, 'REGENERATE');
    if (res.ok) {
      auditService.log({
        module: 'QR Code',
        action: 'UPDATE',
        entityId: nextConfig.qrId || 'active',
        summary: `Regenerated Counter QR token (v${nextVersion})`
      });
    }
    return { ok: res.ok, data: nextConfig };
  },

  savePreset(preset) {
    const state = this.getState();
    const entry = {
      qrId: `qr_${Date.now()}`,
      scanCount: 0,
      createdAt: new Date().toISOString(),
      ...preset
    };
    const nextState = { ...state, items: [entry, ...(state.items || [])] };
    const res = storageAdapter.setItems(ENTITIES.QR_CODES, nextState, 'CREATE');
    if (res.ok) {
      auditService.log({
        module: 'QR Code',
        action: 'CREATE',
        entityId: entry.qrId,
        summary: `Saved Counter QR print preset: ${entry.label}`
      });
    }
    return { ok: res.ok, data: entry };
  },

  recordScan(qrId) {
    const state = this.getState();
    const nextItems = (state.items || []).map((item) =>
      item.qrId === qrId ? { ...item, scanCount: (Number(item.scanCount) || 0) + 1 } : item
    );
    const nextDaily = (state.dailyScans || []).map((d, idx, arr) =>
      idx === arr.length - 1 ? { ...d, scans: (Number(d.scans) || 0) + 1 } : d
    );
    const res = storageAdapter.setItems(
      ENTITIES.QR_CODES,
      { ...state, items: nextItems, dailyScans: nextDaily },
      'SCAN'
    );
    return { ok: res.ok };
  }
};
