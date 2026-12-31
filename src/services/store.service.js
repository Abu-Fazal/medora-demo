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
      tagline: 'Licensed Clinical Retail Pharmacy',
      ownerName: 'Dr. Rajesh Verma (M.Pharm)',
      websiteUrl: 'https://medorapharmacy.in',
      logoUrl: '/favicon.svg',
      photos: [
        { slot: 1, label: 'Storefront Exterior', url: '/images/storefront-exterior.png' },
        { slot: 2, label: 'Main Pharmacy Counter', url: '/images/home-counter.png' },
        { slot: 3, label: 'Pharmacist Consultation Desk', url: '/images/consultation-desk.png' },
        { slot: 4, label: 'Medicine Storage Racks', url: '/images/medicine-racks.png' }
      ],
      amenities: {
        patientParking: true,
        wheelchairAccessible: true,
        coldChainPickup: true,
        emergencyDisclaimerEnabled: true
      },
      hours: [
        { day: 'Monday', open: '08:00', close: '22:30', closed: false },
        { day: 'Tuesday', open: '08:00', close: '22:30', closed: false },
        { day: 'Wednesday', open: '08:00', close: '22:30', closed: false },
        { day: 'Thursday', open: '08:00', close: '22:30', closed: false },
        { day: 'Friday', open: '08:00', close: '22:30', closed: false },
        { day: 'Saturday', open: '08:00', close: '22:30', closed: false },
        { day: 'Sunday', open: '09:00', close: '21:30', closed: false }
      ],
      weeklyHolidays: ['Gazetted Holidays'],
      coldChainFridges: [
        { id: `fr_${Date.now()}`, name: 'Fridge 1', tempC: 4.0, status: 'OK', lastSynced: 'Just now' }
      ],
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

  removeBranch(branchId) {
    const branches = this.listBranches();
    const target = branches.find((b) => b.branchId === branchId);
    if (!target) return { ok: false, error: 'Branch not found.' };
    if (target.isPrimary || branches.length <= 1) {
      return { ok: false, error: 'Primary flagship branch cannot be deleted.' };
    }
    const remaining = branches.filter((b) => b.branchId !== branchId);
    const res = storageAdapter.setItems(ENTITIES.BRANCHES, remaining, 'DELETE');
    if (res.ok) {
      const settings = this.getSettings();
      if (settings.activeBranchId === branchId && remaining[0]) {
        this.setActiveBranch(remaining[0].branchId);
      }
      auditService.log({
        module: 'Store Profile',
        action: 'DELETE',
        entityId: branchId,
        summary: `Removed branch: ${target.shortName || target.name}`
      });
    }
    return { ok: res.ok };
  },

  togglePublicOpenStatus(branchId) {
    const branch = this.listBranches().find((b) => b.branchId === branchId) || this.getActiveBranch();
    if (!branch) return { ok: false };
    return this.updateBranch(branch.branchId, { isOpenPublic: !branch.isOpenPublic });
  },

  submitInquiry(payload) {
    const inquiry = {
      inquiryId: `inq_${Date.now()}`,
      branchId: this.getActiveBranch()?.branchId || 'branch_gk2',
      status: 'NEW',
      staffNote: '',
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

  listInquiries({ branchId = 'ALL' } = {}) {
    const all = storageAdapter.getItems(ENTITIES.INQUIRIES, []);
    if (!branchId || branchId === 'ALL') return all;
    return all.filter((i) => !i.branchId || i.branchId === branchId);
  },

  getUnreadInquiryCount() {
    const all = storageAdapter.getItems(ENTITIES.INQUIRIES, []);
    return all.filter((i) => !i.status || i.status === 'NEW' || i.status === 'RECEIVED').length;
  },

  updateInquiry(inquiryId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.INQUIRIES,
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((inq) => {
          if (inq.inquiryId !== inquiryId) return inq;
          updated = { ...inq, ...patch, updatedAt: new Date().toISOString() };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Inquiries',
        action: 'UPDATE',
        entityId: inquiryId,
        summary: `Updated inquiry from ${updated.fullName} to ${updated.status}`
      });
    }
    return { ok: res.ok, data: updated };
  },

  deleteInquiry(inquiryId) {
    const target = this.listInquiries().find((i) => i.inquiryId === inquiryId);
    const res = storageAdapter.updateItems(
      ENTITIES.INQUIRIES,
      (prev) => (Array.isArray(prev) ? prev.filter((i) => i.inquiryId !== inquiryId) : []),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Inquiries',
        action: 'DELETE',
        entityId: inquiryId,
        summary: `Deleted inquiry from ${target.fullName}`
      });
    }
    return { ok: res.ok };
  }
};
