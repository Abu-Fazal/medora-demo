import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const mediaService = {
  list(category = 'All', query = '') {
    const items = storageAdapter.getItems(ENTITIES.MEDIA, []);
    const q = String(query || '').trim().toLowerCase();
    return items.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const qMatch =
        !q ||
        item.filename.toLowerCase().includes(q) ||
        (item.usedIn || []).some((u) => u.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  },

  getStorageUsage() {
    const items = storageAdapter.getItems(ENTITIES.MEDIA, []);
    const totalBytes = items.reduce((sum, m) => sum + (Number(m.sizeBytes) || 0), 0);
    return {
      assetCount: items.length,
      totalBytes,
      quotaBytes: 10 * 1024 * 1024 * 1024
    };
  },

  uploadAsset(payload) {
    const item = {
      mediaId: `med_asset_${Date.now()}`,
      filename: payload.filename || 'uploaded_asset.png',
      category: payload.category || 'Medicine Images',
      type: payload.type || 'image/png',
      dimensions: payload.dimensions || '800x600',
      sizeBytes: Number(payload.sizeBytes) || 128000,
      url: payload.url || '/images/storefront.jpg',
      usedIn: payload.usedIn || ['Media Library'],
      uploadedAt: new Date().toISOString()
    };
    const res = storageAdapter.updateItems(
      ENTITIES.MEDIA,
      (prev) => [item, ...prev],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Media Library',
        action: 'CREATE',
        entityId: item.mediaId,
        summary: `Uploaded media asset "${item.filename}"`
      });
    }
    return { ok: res.ok, data: item };
  },

  replaceAsset(mediaId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.MEDIA,
      (prev) =>
        prev.map((m) => {
          if (m.mediaId !== mediaId) return m;
          updated = { ...m, ...patch, uploadedAt: new Date().toISOString() };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Media Library',
        action: 'UPDATE',
        entityId: mediaId,
        summary: `Replaced media asset "${updated.filename}"`
      });
    }
    return { ok: res.ok, data: updated };
  },

  removeAsset(mediaId) {
    const target = storageAdapter.getItems(ENTITIES.MEDIA, []).find((m) => m.mediaId === mediaId);
    const res = storageAdapter.updateItems(
      ENTITIES.MEDIA,
      (prev) => prev.filter((m) => m.mediaId !== mediaId),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Media Library',
        action: 'DELETE',
        entityId: mediaId,
        summary: `Deleted media asset "${target.filename}"`
      });
    }
    return { ok: res.ok };
  }
};
