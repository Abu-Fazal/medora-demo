import { DEMO_REFERENCE_DATE, ENTITIES } from '../core/config/constants';
import { getDaysUntilExpiry } from '../core/algorithms/fefoExpiry.algo';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

function enrichLicence(lic) {
  const daysLeft = getDaysUntilExpiry(lic.validUntil, DEMO_REFERENCE_DATE);
  let computedStatus = 'ACTIVE';
  if (daysLeft < 0) computedStatus = 'EXPIRED';
  else if (daysLeft <= 60) computedStatus = 'RENEW_SOON';
  return {
    ...lic,
    daysUntilExpiry: daysLeft,
    status: computedStatus
  };
}

export const licenceService = {
  list({ branchId = 'ALL' } = {}) {
    const raw = storageAdapter.getItems(ENTITIES.LICENCES, []);
    const scoped =
      !branchId || branchId === 'ALL'
        ? raw
        : raw.filter((l) => (l.branchId || 'branch_gk2') === branchId);
    return scoped.map((l) => enrichLicence({ ...l, branchId: l.branchId || 'branch_gk2' }));
  },

  listPublic() {
    return this.list().filter((l) => l.publicVisible !== false);
  },

  getSummary({ branchId = 'ALL' } = {}) {
    const all = this.list({ branchId });
    const active = all.filter((l) => l.status !== 'EXPIRED').length;
    const renewingSoon = all.filter((l) => l.status === 'RENEW_SOON');
    const expired = all.filter((l) => l.status === 'EXPIRED');
    return {
      total: all.length,
      validCount: active,
      renewingSoon,
      expired
    };
  },

  create(payload) {
    const item = {
      licenceId: `lic_${Date.now()}`,
      branchId: 'branch_gk2',
      publicVisible: true,
      coldChainVerified: false,
      inspections: [],
      ...payload
    };
    const res = storageAdapter.updateItems(
      ENTITIES.LICENCES,
      (prev) => [...prev, item],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Licences',
        action: 'CREATE',
        entityId: item.licenceId,
        summary: `Added licence ${item.title} (${item.number})`
      });
    }
    return { ok: res.ok, data: enrichLicence(item) };
  },

  update(licenceId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.LICENCES,
      (prev) =>
        prev.map((l) => {
          if (l.licenceId !== licenceId) return l;
          updated = { ...l, ...patch };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Licences',
        action: 'UPDATE',
        entityId: licenceId,
        summary: `Updated licence ${updated.title} (${updated.number})`
      });
    }
    return { ok: res.ok, data: updated ? enrichLicence(updated) : null };
  },

  togglePublicVisibility(licenceId) {
    const target = this.list().find((l) => l.licenceId === licenceId);
    if (!target) return { ok: false };
    return this.update(licenceId, { publicVisible: !target.publicVisible });
  },

  addInspection(licenceId, payload) {
    const target = this.list().find((l) => l.licenceId === licenceId) || this.list()[0];
    if (!target) return { ok: false };
    const entry = {
      inspectionId: `insp_${Date.now()}`,
      date: payload.date || new Date().toISOString().slice(0, 10),
      inspector: payload.inspector || 'Drugs Inspector (South Zone)',
      result: payload.result || 'Passed',
      reportName: payload.reportName || `Audit_${Date.now()}.pdf`,
      nextAuditDate: payload.nextAuditDate || '2027-06-30'
    };
    const nextInspections = [entry, ...(Array.isArray(target.inspections) ? target.inspections : [])];
    const res = this.update(target.licenceId, { inspections: nextInspections });
    if (res.ok) {
      auditService.log({
        module: 'Licences',
        action: 'CREATE',
        entityId: entry.inspectionId,
        summary: `Logged compliance inspection (${entry.result}) by ${entry.inspector}`
      });
    }
    return { ok: res.ok, data: entry };
  },

  remove(licenceId) {
    const target = this.list().find((l) => l.licenceId === licenceId);
    const res = storageAdapter.updateItems(
      ENTITIES.LICENCES,
      (prev) => prev.filter((l) => l.licenceId !== licenceId),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Licences',
        action: 'DELETE',
        entityId: licenceId,
        summary: `Removed licence ${target.title}`
      });
    }
    return { ok: res.ok };
  }
};
