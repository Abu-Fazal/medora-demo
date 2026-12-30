import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

export const storeService = {
  listBranches() {
    return storageAdapter.getItems(ENTITIES.BRANCHES, []);
  },

  getSettings() {
    return storageAdapter.getItems(ENTITIES.SETTINGS, {});
  },

  updateSettings(patch, summary = 'Updated system settings') {
    const current = this.getSettings();
    const next = { ...current, ...patch };
    const res = storageAdapter.setItems(ENTITIES.SETTINGS, next, 'UPDATE');
    if (res.ok) {
      auditService.log({
        module: 'Settings',
        action: 'UPDATE',
        entityId: 'settings',
        summary
      });
    }
    return { ok: res.ok, data: next };
  },

  getActiveBranch() {
    const branches = this.listBranches();
    const settings = this.getSettings();
    return (
      branches.find((b) => b.branchId === settings.activeBranchId) ||
      branches.find((b) => b.isPrimary) ||
      branches[0] ||
      null
    );
  },

  setActiveBranch(branchId) {
    return this.updateSettings({ activeBranchId: branchId }, `Switched active branch to ${branchId}`);
  },

  updateBranch(branchId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.BRANCHES,
      (branches) =>
        branches.map((b) => {
          if (b.branchId !== branchId) return b;
          updated = { ...b, ...patch };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Store Profile',
        action: 'UPDATE',
        entityId: branchId,
        summary: `Updated store profile for ${updated.shortName || updated.name}`
      });
    }
    return { ok: res.ok, data: updated };
  },

  createBranch(branchInput) {
    const newBranch = {
      branchId: `branch_${Date.now()}`,
      isPrimary: false,
      isOpenPublic: true,
      establishedYear: 2026,
      logoUrl: '/favicon.svg',
      photos: [{ slot: 1, label: 'Storefront Exterior', url: '/images/storefront.jpg' }],
      amenities: {
        patientParking: true,
        wheelchairAccessible: true,
        coldChainPickup: true,
        emergencyDisclaimerEnabled: true
      },
      weeklyHolidays: [],
      coldChainFridges: [{ id: `fr_${Date.now()}`, name: 'Fridge 1', tempC: 4.0, status: 'OK', lastSynced: 'Just now' }],
      ...branchInput
    };
    const res = storageAdapter.updateItems(
      ENTITIES.BRANCHES,
      (branches) => [...branches, newBranch],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Store Profile',
        action: 'CREATE',
        entityId: newBranch.branchId,
        summary: `Added new pharmacy branch: ${newBranch.shortName || newBranch.name}`
      });
    }
    return { ok: res.ok, data: newBranch };
  },

  togglePublicOpenStatus(branchId) {
    const branch = this.listBranches().find((b) => b.branchId === branchId) || this.getActiveBranch();
    if (!branch) return { ok: false };
    return this.updateBranch(branch.branchId, { isOpenPublic: !branch.isOpenPublic });
  },

  submitInquiry(payload) {
    const inquiry = {
      inquiryId: `inq_${Date.now()}`,
      status: 'RECEIVED',
      createdAt: new Date().toISOString(),
      ...payload
    };
    storageAdapter.updateItems(
      ENTITIES.INQUIRIES,
      (prev) => [inquiry, ...(Array.isArray(prev) ? prev : [])],
      [],
      'CREATE'
    );
    auditService.log({
      actor: payload.fullName || 'Public Visitor',
      role: 'PUBLIC',
      module: 'Contact Desk',
      action: 'CREATE',
      entityId: inquiry.inquiryId,
      summary: `New ${payload.topic || 'Pharmacy'} inquiry submitted`
    });
    return { ok: true, data: inquiry };
  },

  listInquiries() {
    return storageAdapter.getItems(ENTITIES.INQUIRIES, []);
  }
};
