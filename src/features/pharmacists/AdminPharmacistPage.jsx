import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ExternalLink, UserPlus } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, pharmacistService, storeService } from '../../services';
import {
  AdminStaggerGrid,
  AdminStaggerItem,
  PageTransition,
  TextMaskReveal
} from '../../shared/animations';
import { Button, Modal, RoleAccessBanner } from '../../shared/ui';
import PharmacistStaffCard from './components/admin/PharmacistStaffCard';
import PharmacistFormModal from './components/admin/PharmacistFormModal';
import PharmacistCertModal from './components/admin/PharmacistCertModal';
import WeeklyRosterBuilderCard from './components/admin/WeeklyRosterBuilderCard';

export default function AdminPharmacistPage() {
  const { staff, activeBranch, session } = useServiceData(
    [ENTITIES.PHARMACISTS, ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.AUTH_SESSION],
    () => ({
      staff: pharmacistService.list(),
      activeBranch: storeService.getActiveBranch(),
      session: authService.getSession()
    })
  );

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canManageStaff = authService.canAccess('publish', 'Full');

  const rosterMatrix = useMemo(
    () => pharmacistService.getWeeklyRosterMatrix(),
    // Recompute whenever staff shift assignments mutate
    [staff]
  );

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingPharmacist, setEditingPharmacist] = useState(null);
  const [certPharmacist, setCertPharmacist] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const onDutyCount = staff.filter((p) => p.onDutyNow).length;

  const handleUploadPhoto = (pharmacistId, dataUrl, fileName) => {
    const res = pharmacistService.update(pharmacistId, { photoUrl: dataUrl });
    if (res.ok) {
      toast.success(`Updated portrait (${fileName})`);
    }
  };

  const handleToggleOnDuty = (pharmacist) => {
    const res = pharmacistService.toggleOnDuty(pharmacist.pharmacistId);
    if (res.ok) {
      const next = Boolean(res.data?.onDutyNow);
      toast.success(
        next ? `${pharmacist.name} marked On Duty` : `${pharmacist.name} marked Off Duty`
      );
    }
  };

  const handleSetPrimaryPublic = (pharmacist) => {
    if (pharmacist.isPrimaryPublic) {
      toast('At least one primary pharmacist is required by pharmacy regulations.');
      return;
    }
    const res = pharmacistService.setPrimaryPublic(pharmacist.pharmacistId);
    if (res.ok) {
      toast.success(`${pharmacist.name} set as Primary Displayed Pharmacist`);
    }
  };

  const handleTogglePublicVisible = (pharmacist) => {
    const next = pharmacist.publicVisible === false;
    const res = pharmacistService.update(pharmacist.pharmacistId, { publicVisible: next });
    if (res.ok) {
      toast.success(
        next
          ? `${pharmacist.name} shown on public /pharmacist`
          : `${pharmacist.name} hidden from public /pharmacist`
      );
    }
  };

  const handleOpenAdd = () => {
    if (!canManageStaff) {
      toast.error('Only Super Admin can add or modify registered pharmacist staff.');
      return;
    }
    setEditingPharmacist(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (pharmacist) => {
    if (!canManageStaff) {
      toast.error('Only Super Admin can edit pharmacist records.');
      return;
    }
    setEditingPharmacist(pharmacist);
    setFormModalOpen(true);
  };

  const handleSavePharmacist = (payload) => {
    if (editingPharmacist) {
      const res = pharmacistService.update(editingPharmacist.pharmacistId, payload);
      if (res.ok) {
        if (payload.isPrimaryPublic && !editingPharmacist.isPrimaryPublic) {
          pharmacistService.setPrimaryPublic(editingPharmacist.pharmacistId);
        }
        setFormModalOpen(false);
        setEditingPharmacist(null);
        toast.success(`Updated profile for ${payload.name}`);
      }
      return;
    }

    const res = pharmacistService.create({
      ...payload,
      branchId: activeBranch?.branchId || 'branch_gk2'
    });
    if (res.ok && res.data) {
      if (payload.isPrimaryPublic) {
        pharmacistService.setPrimaryPublic(res.data.pharmacistId);
      }
      setFormModalOpen(false);
      toast.success(`Added ${payload.name} (${payload.regNo}) to staff roster`);
    }
  };

  const handleReplaceCertFile = (pharmacistId, fileName) => {
    const res = pharmacistService.update(pharmacistId, { certificateFile: fileName });
    if (res.ok) {
      setCertPharmacist((prev) =>
        prev && prev.pharmacistId === pharmacistId ? { ...prev, certificateFile: fileName } : prev
      );
      toast.success(`Updated registration certificate (${fileName})`);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (staff.length <= 1) {
      toast.error('At least one registered pharmacist must remain on record.');
      setDeleteTarget(null);
      return;
    }
    const wasPrimary = deleteTarget.isPrimaryPublic;
    const res = pharmacistService.remove(deleteTarget.pharmacistId);
    if (res.ok) {
      if (wasPrimary) {
        const remaining = pharmacistService.list();
        if (remaining[0]) {
          pharmacistService.setPrimaryPublic(remaining[0].pharmacistId);
        }
      }
      toast.success(`Removed ${deleteTarget.name} from pharmacist roster`);
      setDeleteTarget(null);
    }
  };

  const handleSaveRoster = (matrixRows) => {
    if (!canManageStaff) {
      toast.error('Only Super Admin can publish duty roster changes.');
      return;
    }
    const res = pharmacistService.updateWeeklyRoster(matrixRows);
    if (res.ok) {
      toast.success('Weekly duty roster saved & synced to public /pharmacist');
    }
  };

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-6">
        {/* 1. Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Pharmacist Staff &amp; Duty Roster
              </h1>
            </TextMaskReveal>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <p className="font-body text-body-md text-muted-slate tabular-nums">
                {staff.length} registered pharmacists · {onDutyCount} currently on duty
              </p>
              <Link
                to={PUBLIC_ROUTES.PHARMACIST}
                className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline"
              >
                <span>Open Public /pharmacist</span>
                <ExternalLink size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <Button
            variant="accent"
            size="md"
            disabled={!canManageStaff}
            onClick={handleOpenAdd}
            className="self-start lg:self-auto shrink-0"
          >
            <UserPlus size={16} aria-hidden="true" />
            <span>Add Pharmacist</span>
          </Button>
        </div>

        {!canManageStaff && (
          <RoleAccessBanner
            moduleLabel="Pharmacist Staff & Roster"
            currentRole={currentRole}
            accessLevel="View"
            requiredAction="add, edit, delete staff, or publish weekly duty roster changes"
          />
        )}

        {/* 2. Registered Pharmacist Horizontal CRUD Cards */}
        <AdminStaggerGrid
          as="section"
          stagger={0.055}
          aria-label="Registered Pharmacists"
          className="flex flex-col gap-4"
        >
          {staff.map((person) => (
            <AdminStaggerItem key={person.pharmacistId}>
              <PharmacistStaffCard
                pharmacist={person}
                canDelete={canManageStaff && staff.length > 1}
                onUploadPhoto={(id, dataUrl, fileName) => {
                  if (!canManageStaff) {
                    toast.error('Only Super Admin can update staff portraits.');
                    return;
                  }
                  handleUploadPhoto(id, dataUrl, fileName);
                }}
                onToggleOnDuty={(p) => {
                  if (!canManageStaff) {
                    toast.error('Only Super Admin can change duty status.');
                    return;
                  }
                  handleToggleOnDuty(p);
                }}
                onSetPrimaryPublic={(p) => {
                  if (!canManageStaff) {
                    toast.error('Only Super Admin can change primary pharmacist.');
                    return;
                  }
                  handleSetPrimaryPublic(p);
                }}
                onTogglePublicVisible={(p) => {
                  if (!canManageStaff) {
                    toast.error('Only Super Admin can change public visibility.');
                    return;
                  }
                  handleTogglePublicVisible(p);
                }}
                onEdit={handleOpenEdit}
                onOpenCertificate={setCertPharmacist}
                onDelete={setDeleteTarget}
              />
            </AdminStaggerItem>
          ))}
        </AdminStaggerGrid>

        {/* 3. Interactive Mon–Sun Weekly Duty Roster Matrix */}
        <WeeklyRosterBuilderCard
          staff={staff}
          initialMatrix={rosterMatrix}
          onSaveRoster={handleSaveRoster}
        />

        {/* Add / Edit Pharmacist Modal */}
        <PharmacistFormModal
          open={formModalOpen}
          editingPharmacist={editingPharmacist}
          onClose={() => {
            setFormModalOpen(false);
            setEditingPharmacist(null);
          }}
          onSave={handleSavePharmacist}
        />

        {/* Registration Certificate Preview Modal */}
        <PharmacistCertModal
          pharmacist={certPharmacist}
          branch={activeBranch}
          onClose={() => setCertPharmacist(null)}
          onReplaceCertFile={handleReplaceCertFile}
        />

        {/* Delete Pharmacist Confirmation Modal */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Remove Registered Pharmacist"
          description="This removes the pharmacist from the staff directory and public duty roster."
          maxWidth={460}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete Staff Member
              </Button>
            </>
          }
        >
          {deleteTarget && (
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Remove <strong>{deleteTarget.name}</strong> (
              <span className="tabular-nums">{deleteTarget.regNo}</span>)? Any assigned shifts in
              the weekly roster will become unassigned until updated.
            </p>
          )}
        </Modal>
      </div>
    </PageTransition>
  );
}
