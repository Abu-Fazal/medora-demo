import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const cmsService = {
  getState() {
    return storageAdapter.getItems(ENTITIES.CMS_PAGES, {
      activeLanguage: 'en',
      publishStatus: 'PUBLISHED',
      scheduledAt: null,
      sections: [],
      banners: [],
      announcement: { enabled: false }
    });
  },

  getSections() {
    return [...(this.getState().sections || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  },

  setLanguage(lang) {
    const state = this.getState();
    const nextLang = lang === 'hi' ? 'hi' : 'en';
    const res = storageAdapter.setItems(
      ENTITIES.CMS_PAGES,
      { ...state, activeLanguage: nextLang },
      'UPDATE'
    );
    return { ok: res.ok, activeLanguage: nextLang };
  },

  setPublishStatus(status, scheduledAt = null) {
    const state = this.getState();
    const next = { ...state, publishStatus: status, scheduledAt };
    const res = storageAdapter.setItems(ENTITIES.CMS_PAGES, next, 'PUBLISH');
    if (res.ok) {
      auditService.log({
        module: 'Page Builder',
        action: 'PUBLISH',
        entityId: 'home',
        summary: `Page Builder status updated to ${status}`
      });
    }
    return { ok: res.ok, data: next };
  },

  updateSection(sectionId, patch) {
    const state = this.getState();
    const sections = (state.sections || []).map((s) =>
      s.sectionId === sectionId ? { ...s, ...patch } : s
    );
    const res = storageAdapter.setItems(ENTITIES.CMS_PAGES, { ...state, sections }, 'UPDATE');
    if (res.ok) {
      auditService.log({
        module: 'Page Builder',
        action: 'UPDATE',
        entityId: sectionId,
        summary: `Updated homepage section (${sectionId})`
      });
    }
    return { ok: res.ok };
  },

  toggleSectionVisibility(sectionId) {
    const section = this.getSections().find((s) => s.sectionId === sectionId);
    if (!section) return { ok: false };
    return this.updateSection(sectionId, { visible: !section.visible });
  },

  reorderSections(orderedIds = []) {
    const state = this.getState();
    const rank = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const sections = (state.sections || []).map((s) => ({
      ...s,
      order: rank.get(s.sectionId) || s.order
    }));
    const res = storageAdapter.setItems(ENTITIES.CMS_PAGES, { ...state, sections }, 'REORDER');
    if (res.ok) {
      auditService.log({
        module: 'Page Builder',
        action: 'UPDATE',
        entityId: 'order',
        summary: 'Reordered homepage sections'
      });
    }
    return { ok: res.ok };
  },

  updateBanner(bannerId, patch) {
    const state = this.getState();
    const banners = (state.banners || []).map((b) =>
      b.bannerId === bannerId ? { ...b, ...patch } : b
    );
    const res = storageAdapter.setItems(ENTITIES.CMS_PAGES, { ...state, banners }, 'UPDATE');
    return { ok: res.ok };
  },

  addBanner(banner) {
    const state = this.getState();
    const next = {
      bannerId: `ban_${Date.now()}`,
      status: 'ACTIVE',
      ...banner
    };
    const res = storageAdapter.setItems(
      ENTITIES.CMS_PAGES,
      { ...state, banners: [next, ...(state.banners || [])] },
      'CREATE'
    );
    return { ok: res.ok, data: next };
  },

  updateAnnouncement(patch) {
    const state = this.getState();
    const announcement = { ...(state.announcement || {}), ...patch };
    const res = storageAdapter.setItems(ENTITIES.CMS_PAGES, { ...state, announcement }, 'UPDATE');
    if (res.ok) {
      auditService.log({
        module: 'Page Builder',
        action: 'UPDATE',
        entityId: 'announcement',
        summary: `Updated announcement bar (${announcement.enabled ? 'Enabled' : 'Disabled'})`
      });
    }
    return { ok: res.ok, data: announcement };
  }
};
