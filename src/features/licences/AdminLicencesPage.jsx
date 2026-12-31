import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, Building2, CircleCheck, ExternalLink, Plus, Search, X } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { formatDateDDMMMYYYY } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, licenceService, storeService } from '../../services';
import {
  AdminStaggerGrid,
  AdminStaggerItem,
  PageTransition,
  TextMaskReveal
} from '../../shared/animations';
import { Button, EmptyState, Modal, RoleAccessBanner } from '../../shared/ui';
import LicencePdfModal from './components/LicencePdfModal';
import LicenceUploadDropzone from './components/admin/LicenceUploadDropzone';
import LicenceCrudCard from './components/admin/LicenceCrudCard';
import LicenceFormModal from './components/admin/LicenceFormModal';
import InspectionHistoryCard from './components/admin/InspectionHistoryCard';

export default function AdminLicencesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [branchScope, setBranchScope] = useState('ACTIVE');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');

  const { allLicences, activeBranch, branches, session } = useServiceData(
    [ENTITIES.LICENCES, ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.AUTH_SESSION],
    () => ({
      allLicences: licenceService.list(),
      activeBranch: storeService.getActiveBranch(),
      branches: storeService.listBranches(),
      session: authService.getSession()
    })
  );

  const resolvedBranchId =
    branchScope === 'ACTIVE' ? activeBranch?.branchId || 'ALL' : branchScope;

  const licences = useMemo(() => {
    if (!resolvedBranchId || resolvedBranchId === 'ALL') return allLicences;
    return allLicences.filter((l) => (l.branchId || 'branch_gk2') === resolvedBranchId);
  }, [allLicences, resolvedBranchId]);

  const summary = useMemo(() => {
    const active = licences.filter((l) => l.status !== 'EXPIRED').length;
    const renewingSoon = licences.filter((l) => l.status === 'RENEW_SOON');
    const expired = licences.filter((l) => l.status === 'EXPIRED');
    return {
      total: licences.length,
      validCount: active,
      renewingSoon,
      expired
    };
  }, [licences]);

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canViewLicences = authService.canAccess('licences', 'View');
  const canEditLicences = authService.canAccess('licences', 'Edit');
  const canDeleteLicences = authService.canAccess('licences', 'Full');

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
      setBranchScope('ALL');
    }
  }, [searchParams]);

  const visibleLicences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return licences;
    return licences.filter(
      (l) =>
        String(l.title || '').toLowerCase().includes(q) ||
        String(l.number || '').toLowerCase().includes(q) ||
        String(l.formType || '').toLowerCase().includes(q) ||
        String(l.holderName || '').toLowerCase().includes(q)
    );
  }, [licences, searchQuery]);

  const urgentLicence = summary.expired[0] || summary.renewingSoon[0] || null;
  const [selectedDropzoneId, setSelectedDropzoneId] = useState(
    () => urgentLicence?.licenceId || licences[0]?.licenceId || ''
  );
  const [previewLicence, setPreviewLicence] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingLicence, setEditingLicence] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!selectedDropzoneId && licences[0]?.licenceId) {
      setSelectedDropzoneId(licences[0].licenceId);
    }
  }, [licences, selectedDropzoneId]);

  const handleTogglePublic = (licence) => {
    if (!canEditLicences) {
      toast.error('Your current role cannot modify statutory licence visibility.');
      return;
    }
    const res = licenceService.togglePublicVisibility(licence.licenceId);
    if (res.ok) {
      const visible = res.data?.publicVisible !== false;
      toast.success(
        visible
          ? `${licence.title} is now visible on /licences`
          : `${licence.title} hidden from public /licences`
      );
    }
  };

  const handleAttachDocument = (licenceId, filePayload) => {
    if (!canEditLicences) {
      toast.error('Your current role cannot upload or replace licence scans.');
      return;
    }
    const targetId = licenceId || licences[0]?.licenceId;
    const target = licences.find((l) => l.licenceId === targetId);
    if (!target) return;
    const res = licenceService.update(target.licenceId, {
      documentName: filePayload.documentName,
      documentPreviewUrl: filePayload.documentPreviewUrl
    });
    if (res.ok) {
      toast.success(`Uploaded ${filePayload.documentName} to ${target.title}`);
    }
  };

  const handleOpenCreate = () => {
    if (!canEditLicences) {
      toast.error('Your current role cannot add new statutory licences.');
      return;
    }
    setEditingLicence(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (licence) => {
    if (!canEditLicences) {
      toast.error('Your current role has read-only access to statutory licences.');
      return;
    }
    setEditingLicence(licence);
    setFormModalOpen(true);
  };

  const handleSaveLicence = (formData) => {
    if (editingLicence) {
      const res = licenceService.update(editingLicence.licenceId, formData);
      if (res.ok) {
        setFormModalOpen(false);
        setEditingLicence(null);
        toast.success(`Updated ${formData.title} (synced to /licences)`);
      }
      return;
    }

    const targetBranchId =
      branchScope === 'ALL' || branchScope === 'ACTIVE'
        ? activeBranch?.branchId || 'branch_gk2'
        : branchScope;
    const res = licenceService.create({
      ...formData,
      branchId: targetBranchId
    });
    if (res.ok) {
      setFormModalOpen(false);
      toast.success(`Added ${formData.title} to Compliance Vault`);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (!canDeleteLicences) {
      toast.error('Only Super Admin can delete statutory licence records.');
      setDeleteTarget(null);
      return;
    }
    const res = licenceService.remove(deleteTarget.licenceId);
    if (res.ok) {
      toast.success(`Removed ${deleteTarget.title} from vault`);
      setDeleteTarget(null);
    }
  };

  const handleLogInspection = (licenceId, payload) => {
    if (!canEditLicences) {
      toast.error('Your current role cannot log compliance inspection records.');
      return;
    }
    const res = licenceService.addInspection(licenceId, payload);
    if (res.ok) {
      toast.success(`Logged ${payload.result} inspection entry`);
    }
  };

  const handlePreviewLatest = () => {
    const target =
      licences.find((l) => l.licenceId === selectedDropzoneId) || licences[0] || null;
    if (target) setPreviewLicence(target);
  };

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-6">
        {/* 1. Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Drug Licences &amp; Compliance Vault
              </h1>
            </TextMaskReveal>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <p className="font-body text-body-md text-muted-slate">
                Displayed publicly on /licences for customer verification ({summary.validCount}/
                {summary.total} active)
              </p>
              <Link
                to={PUBLIC_ROUTES.LICENCES}
                className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline"
              >
                <span>Open Public /licences</span>
                <ExternalLink size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded border border-border-architectural bg-card-surface px-3 h-10">
              <Building2 size={14} className="text-primary shrink-0" aria-hidden="true" />
              <select
                aria-label="Filter drug licences by branch"
                value={branchScope}
                onChange={(e) => setBranchScope(e.target.value)}
                className="bg-transparent border-0 font-label text-label-sm text-ink-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ACTIVE">
                  Active: {activeBranch?.shortName || activeBranch?.name || 'Flagship'}
                </option>
                <option value="ALL">All Branches ({branches.length})</option>
                {branches
                  .filter((b) => b.branchId !== activeBranch?.branchId)
                  .map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.shortName || b.name}
                    </option>
                  ))}
              </select>
            </div>

            <Button
              variant="accent"
              size="md"
              disabled={!canEditLicences}
              onClick={handleOpenCreate}
              className="self-start lg:self-auto shrink-0"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add Document / Licence</span>
            </Button>
          </div>
        </div>

        {!canEditLicences && (
          <RoleAccessBanner
            moduleLabel="Drug Licences"
            currentRole={currentRole}
            accessLevel={canViewLicences ? 'View' : 'None'}
            requiredAction="add, edit, upload, or delete statutory licences"
          />
        )}

        {/* Inline Licence Search Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-[320px]">
            <Search
              size={14}
              className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by licence number, form type..."
              aria-label="Filter drug licences"
              className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  if (searchParams.has('q')) {
                    const next = new URLSearchParams(searchParams);
                    next.delete('q');
                    setSearchParams(next, { replace: true });
                  }
                }}
                aria-label="Clear licence filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-0.5"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <span className="font-label text-label-sm text-muted-slate tabular-nums">
            Showing {visibleLicences.length} of {licences.length} certificate{licences.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* 2. Dynamic Renewal Alert Banner */}
        {urgentLicence ? (
          <div className="bg-amber-tint border border-amber-turmeric/40 border-l-4 border-l-amber-turmeric rounded-lg px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <AlertTriangle
                size={18}
                className="text-amber-turmeric shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="font-body text-body-sm text-on-amber-tint tabular-nums leading-snug">
                <strong className="font-semibold">Reminder:</strong> {urgentLicence.title} renewal{' '}
                {urgentLicence.daysUntilExpiry < 0
                  ? 'overdue'
                  : `due in ${urgentLicence.daysUntilExpiry} days`}{' '}
                ({formatDateDDMMMYYYY(urgentLicence.validUntil)}). Upload updated PDF to avoid
                public badge downgrade.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOpenEdit(urgentLicence)}
              className="px-3.5 py-1.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-sm font-semibold cursor-pointer border-0 shrink-0 transition-colors"
            >
              Update Renewal Date
            </button>
          </div>
        ) : (
          <div className="bg-primary-tint border border-primary/30 border-l-4 border-l-primary rounded-lg px-4 sm:px-5 py-3.5 flex items-center gap-2.5">
            <CircleCheck size={18} className="text-primary shrink-0" aria-hidden="true" />
            <p className="font-body text-body-sm text-on-primary-tint">
              <strong className="font-semibold">Compliance Clear:</strong> All {summary.total}{' '}
              statutory licences are active with more than 60 days validity remaining.
            </p>
          </div>
        )}

        {/* 3. Interactive Licence Document PDF / Image Upload Dropzone */}
        <LicenceUploadDropzone
          licences={licences}
          selectedLicenceId={selectedDropzoneId}
          onSelectLicenceId={setSelectedDropzoneId}
          onAttachFile={handleAttachDocument}
          onPreviewLatest={handlePreviewLatest}
        />

        {/* 4. 2x2 Managed Licence CRUD Cards Grid */}
        {visibleLicences.length === 0 ? (
          <div className="bg-card-surface border border-border-architectural rounded-lg p-6">
            <EmptyState
              title="No licences match this branch or search filter"
              description="Switch to All Branches or clear your search term to inspect all certificates."
              actionLabel="Show All Branches"
              onAction={() => {
                setBranchScope('ALL');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <AdminStaggerGrid
            as="section"
            stagger={0.05}
            aria-label="Managed Licences"
            className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6"
          >
            {visibleLicences.map((lic) => (
              <AdminStaggerItem key={lic.licenceId} className="flex">
                <LicenceCrudCard
                  licence={lic}
                  onTogglePublic={handleTogglePublic}
                  onPreview={setPreviewLicence}
                  onEdit={handleOpenEdit}
                  onReplaceDocument={handleAttachDocument}
                  onDelete={(target) => {
                    if (!canDeleteLicences) {
                      toast.error('Only Super Admin can delete statutory licences.');
                      return;
                    }
                    setDeleteTarget(target);
                  }}
                />
              </AdminStaggerItem>
            ))}
          </AdminStaggerGrid>
        )}

        {/* 5. Compliance Inspection History Table */}
        <InspectionHistoryCard licences={licences} onLogInspection={handleLogInspection} />

        {/* PDF / Scan Preview Modal */}
        <LicencePdfModal
          licence={previewLicence}
          branch={activeBranch}
          onClose={() => setPreviewLicence(null)}
        />

        {/* Add / Edit Statutory Licence Modal */}
        <LicenceFormModal
          open={formModalOpen}
          editingLicence={editingLicence}
          activeBranch={activeBranch}
          onClose={() => {
            setFormModalOpen(false);
            setEditingLicence(null);
          }}
          onSave={handleSaveLicence}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Statutory Licence"
          description="This permanently removes the certificate from both Admin Vault and public /licences."
          maxWidth={460}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete Certificate
              </Button>
            </>
          }
        >
          {deleteTarget && (
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Remove <strong>{deleteTarget.title}</strong> (
              <span className="tabular-nums">{deleteTarget.number}</span>) from your compliance
              vault?
            </p>
          )}
        </Modal>
      </div>
    </PageTransition>
  );
}
