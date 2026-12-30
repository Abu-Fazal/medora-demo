import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, CircleCheck, ExternalLink, Plus } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { formatDateDDMMMYYYY } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { licenceService, storeService } from '../../services';
import { PageTransition, TextMaskReveal } from '../../shared/animations';
import { Button, Modal } from '../../shared/ui';
import LicencePdfModal from './components/LicencePdfModal';
import LicenceUploadDropzone from './components/admin/LicenceUploadDropzone';
import LicenceCrudCard from './components/admin/LicenceCrudCard';
import LicenceFormModal from './components/admin/LicenceFormModal';
import InspectionHistoryCard from './components/admin/InspectionHistoryCard';

export default function AdminLicencesPage() {
  const { licences, summary, activeBranch } = useServiceData(
    [ENTITIES.LICENCES, ENTITIES.BRANCHES, ENTITIES.SETTINGS],
    () => ({
      licences: licenceService.list(),
      summary: licenceService.getSummary(),
      activeBranch: storeService.getActiveBranch()
    })
  );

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
    setEditingLicence(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (licence) => {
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

    const res = licenceService.create({
      ...formData,
      branchId: activeBranch?.branchId || 'branch_gk2'
    });
    if (res.ok) {
      setFormModalOpen(false);
      toast.success(`Added ${formData.title} to Compliance Vault`);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = licenceService.remove(deleteTarget.licenceId);
    if (res.ok) {
      toast.success(`Removed ${deleteTarget.title} from vault`);
      setDeleteTarget(null);
    }
  };

  const handleLogInspection = (licenceId, payload) => {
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

          <Button variant="accent" size="md" onClick={handleOpenCreate} className="self-start lg:self-auto shrink-0">
            <Plus size={16} aria-hidden="true" />
            <span>Add Document / Licence</span>
          </Button>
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
        <section
          aria-label="Managed Licences"
          className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6"
        >
          {licences.map((lic) => (
            <LicenceCrudCard
              key={lic.licenceId}
              licence={lic}
              onTogglePublic={handleTogglePublic}
              onPreview={setPreviewLicence}
              onEdit={handleOpenEdit}
              onReplaceDocument={handleAttachDocument}
              onDelete={setDeleteTarget}
            />
          ))}
        </section>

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
