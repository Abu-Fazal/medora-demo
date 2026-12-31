import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import { CircleCheck, Plus } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, storeService } from '../../services';
import {
  ADMIN_MOTION,
  AdminStaggerGrid,
  AdminStaggerItem,
  PageTransition,
  TextMaskReveal
} from '../../shared/animations';
import { Button, Modal, RoleAccessBanner } from '../../shared/ui';
import BranchSwitcherBar from './components/admin/BranchSwitcherBar';
import BrandIdentityCard from './components/admin/BrandIdentityCard';
import ContactDesksCard from './components/admin/ContactDesksCard';
import LocationCoordsCard from './components/admin/LocationCoordsCard';
import OperatingHoursCard from './components/admin/OperatingHoursCard';
import LiveStorePreviewCard from './components/admin/LiveStorePreviewCard';

const EMPTY_NEW_BRANCH = {
  shortName: '',
  name: '',
  licenceNo: 'DL-ND/20/2026/',
  phone: '+91 11 4082 ',
  emergencyPhone: '+91 11 4082 ',
  whatsapp: '+91 98110 ',
  email: 'branch@medorapharmacy.in',
  address: '',
  landmark: '',
  cityStatePin: 'New Delhi, Delhi 1100',
  coordsDisplay: '28.5494° N, 77.2200° E'
};

function parseCoordsInput(displayStr, prevCoords = {}) {
  const nums = String(displayStr || '').match(/-?\d+(\.\d+)?/g);
  const lat = nums && nums[0] ? Number(nums[0]) : prevCoords.lat || 28.5342;
  const lng = nums && nums[1] ? Number(nums[1]) : prevCoords.lng || 77.2428;
  return {
    lat,
    lng,
    display: displayStr
  };
}

function cloneBranch(branch) {
  if (!branch) return {};
  return JSON.parse(JSON.stringify(branch));
}

export default function AdminStoreProfilePage() {
  const { branches, activeBranch, session } = useServiceData(
    [ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.AUTH_SESSION],
    () => ({
      branches: storeService.listBranches(),
      activeBranch: storeService.getActiveBranch(),
      session: authService.getSession()
    })
  );

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canManageProfile = authService.canAccess('publish', 'Full');

  const [draft, setDraft] = useState(() => cloneBranch(activeBranch));
  const [isDirty, setIsDirty] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [newBranchForm, setNewBranchForm] = useState(EMPTY_NEW_BRANCH);

  // Sync draft when switching active branch or external store mutation when not editing
  useEffect(() => {
    if (!activeBranch) return;
    setDraft(cloneBranch(activeBranch));
    setIsDirty(false);
  }, [activeBranch?.branchId]);

  const handleSelectBranch = (branchId) => {
    storeService.setActiveBranch(branchId);
    const found = branches.find((b) => b.branchId === branchId);
    toast.success(`Switched active branch to ${found?.shortName || found?.name || branchId}`);
  };

  const handleTogglePublicOpen = (nextOpen) => {
    if (!canManageProfile) {
      toast.error('Only Super Admin can pause or publish store open status.');
      return;
    }
    if (!activeBranch?.branchId) return;
    storeService.updateBranch(activeBranch.branchId, { isOpenPublic: nextOpen });
    setDraft((prev) => ({ ...prev, isOpenPublic: nextOpen }));
    toast.success(nextOpen ? 'Store counter set to Open Now' : 'Store counter paused publicly');
  };

  const handleChangeField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleChangeAmenity = (amenityKey, value) => {
    setDraft((prev) => ({
      ...prev,
      amenities: {
        ...(prev.amenities || {}),
        [amenityKey]: value
      }
    }));
    setIsDirty(true);
  };

  const handleChangeCoords = (displayStr) => {
    setDraft((prev) => {
      const parsed = parseCoordsInput(displayStr, prev.coords);
      return {
        ...prev,
        coords: parsed,
        mapUrl: `https://maps.google.com/?q=${parsed.lat},${parsed.lng}`
      };
    });
    setIsDirty(true);
  };

  const handleUpdatePhotoSlot = (slotNumber, dataUrl) => {
    setDraft((prev) => {
      const existing = Array.isArray(prev.photos) ? [...prev.photos] : [];
      const idx = existing.findIndex((p) => p.slot === slotNumber);
      if (idx >= 0) {
        existing[idx] = { ...existing[idx], url: dataUrl };
      } else {
        existing.push({ slot: slotNumber, label: `Store Photo ${slotNumber}`, url: dataUrl });
      }
      return { ...prev, photos: existing };
    });
    setIsDirty(true);
  };

  const handleToggleHoliday = (tag, matchedWeekday) => {
    setDraft((prev) => {
      const list = Array.isArray(prev.weeklyHolidays) ? [...prev.weeklyHolidays] : [];
      const exists = list.includes(tag);
      const nextHolidays = exists ? list.filter((h) => h !== tag) : [...list, tag];

      let nextHours = prev.hours;
      if (matchedWeekday && Array.isArray(prev.hours)) {
        nextHours = prev.hours.map((row) =>
          row.day === matchedWeekday ? { ...row, closed: !exists } : row
        );
      }

      return {
        ...prev,
        weeklyHolidays: nextHolidays,
        hours: nextHours
      };
    });
    setIsDirty(true);
  };

  const handleUpdateHourRow = (dayName, patch) => {
    setDraft((prev) => ({
      ...prev,
      hours: (prev.hours || []).map((row) =>
        row.day === dayName ? { ...row, ...patch } : row
      )
    }));
    setIsDirty(true);
  };

  const handleAddHolidayException = () => {
    const label = 'Jan 26 (24×7 Open)';
    setDraft((prev) => {
      const list = Array.isArray(prev.weeklyHolidays) ? [...prev.weeklyHolidays] : [];
      if (list.includes(label)) return prev;
      return { ...prev, weeklyHolidays: [...list, label] };
    });
    setIsDirty(true);
  };

  const handleDiscardChanges = () => {
    if (!activeBranch) return;
    setDraft(cloneBranch(activeBranch));
    setIsDirty(false);
    toast.success('Reverted unsaved store profile changes');
  };

  const handleSaveAndPublish = () => {
    if (!canManageProfile) {
      toast.error('Only Super Admin can save or publish store profile edits.');
      return;
    }
    if (!activeBranch?.branchId) return;
    if (!String(draft.name || '').trim()) {
      toast.error('Medical Store Name cannot be empty.');
      return;
    }
    const res = storeService.updateBranch(activeBranch.branchId, draft);
    if (res.ok) {
      setIsDirty(false);
      toast.success('Store profile saved & synced to /location, /contact, and Footer');
    } else {
      toast.error('Could not save store profile (browser storage limit reached).');
    }
  };

  const handleCreateBranchSubmit = (e) => {
    e.preventDefault();
    const shortName = newBranchForm.shortName.trim();
    const address = newBranchForm.address.trim();
    if (!shortName || !address) {
      toast.error('Please enter Branch Short Name and Licensed Address.');
      return;
    }
    const coords = parseCoordsInput(newBranchForm.coordsDisplay);
    const res = storeService.createBranch({
      shortName,
      name: newBranchForm.name.trim() || `Medora Apothecary, ${shortName}`,
      licenceNo: newBranchForm.licenceNo.trim() || `DL-ND/20/2026/${Math.floor(100000 + Math.random() * 899999)}`,
      phone: newBranchForm.phone.trim() || '+91 11 4082 9400',
      emergencyPhone: newBranchForm.emergencyPhone.trim() || '+91 11 4082 9499',
      whatsapp: newBranchForm.whatsapp.trim() || '+91 98110 42915',
      email: newBranchForm.email.trim() || 'care@medorapharmacy.in',
      address,
      landmark: newBranchForm.landmark.trim() || 'Near Main Market',
      cityStatePin: newBranchForm.cityStatePin.trim() || 'New Delhi, Delhi 110048',
      coords,
      mapUrl: `https://maps.google.com/?q=${coords.lat},${coords.lng}`,
      description: `Licensed Medora retail pharmacy branch in ${shortName}, New Delhi with verified cold-chain counter.`
    });

    if (res.ok && res.data) {
      storeService.setActiveBranch(res.data.branchId);
      setNewBranchForm(EMPTY_NEW_BRANCH);
      setAddModalOpen(false);
      toast.success(`Added & switched to branch: ${res.data.shortName}`);
    }
  };

  const handleConfirmDeleteBranch = () => {
    if (!activeBranch?.branchId) return;
    const res = storeService.removeBranch(activeBranch.branchId);
    if (res.ok) {
      setDeleteModalOpen(false);
      toast.success(`Deleted branch ${activeBranch.shortName || activeBranch.name}`);
    } else {
      toast.error(res.error || 'Unable to delete branch.');
    }
  };

  if (!activeBranch) return null;

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-6">
        {/* 1. Multi-Branch Switcher Bar (+ Add Branch CRUD) */}
        <BranchSwitcherBar
          branches={branches}
          activeBranch={activeBranch}
          onSelectBranch={handleSelectBranch}
          onOpenAddModal={() => {
            if (!canManageProfile) {
              toast.error('Only Super Admin can create new pharmacy branches.');
              return;
            }
            setAddModalOpen(true);
          }}
          onTogglePublicOpen={handleTogglePublicOpen}
          onRequestDeleteBranch={() => {
            if (!canManageProfile) {
              toast.error('Only Super Admin can delete pharmacy branches.');
              return;
            }
            setDeleteModalOpen(true);
          }}
        />

        {!canManageProfile && (
          <RoleAccessBanner
            moduleLabel="Store Profile & Branches"
            currentRole={currentRole}
            accessLevel="View"
            requiredAction="publish store profile edits or add/delete branches"
          />
        )}

        {/* 2. Page Header + Discard / Save & Publish Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Store Profile &amp; Location
              </h1>
            </TextMaskReveal>
            <p className="font-body text-body-md text-muted-slate mt-1">
              Changes sync immediately to the public Store Location, Contact, and Footer blocks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <AnimatePresence initial={false}>
              {isDirty && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={ADMIN_MOTION.springSnappy}
                  className="px-3 py-1 rounded-full bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold"
                >
                  Unsaved edits
                </motion.span>
              )}
            </AnimatePresence>
            <Button
              variant="secondary"
              size="md"
              disabled={!isDirty}
              onClick={handleDiscardChanges}
            >
              Discard Changes
            </Button>
            <Button
              variant="accent"
              size="md"
              disabled={!canManageProfile}
              onClick={handleSaveAndPublish}
            >
              <CircleCheck size={16} aria-hidden="true" />
              <span>Save &amp; Publish Profile</span>
            </Button>
          </div>
        </div>

        {/* 3. Asymmetric 2-Column Editorial Form Layout (7 cols Left / 5 cols Pinned Sticky Preview) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <AdminStaggerGrid stagger={0.055} className="lg:col-span-7 flex flex-col gap-6 min-w-0">
            <AdminStaggerItem>
              <BrandIdentityCard
                draft={draft}
                onChangeField={handleChangeField}
                onUpdatePhotoSlot={handleUpdatePhotoSlot}
              />
            </AdminStaggerItem>

            <AdminStaggerItem>
              <ContactDesksCard
                draft={draft}
                onChangeField={handleChangeField}
                onChangeAmenity={handleChangeAmenity}
              />
            </AdminStaggerItem>

            <AdminStaggerItem>
              <LocationCoordsCard
                draft={draft}
                onChangeField={handleChangeField}
                onChangeCoords={handleChangeCoords}
                onChangeAmenity={handleChangeAmenity}
              />
            </AdminStaggerItem>

            <AdminStaggerItem>
              <OperatingHoursCard
                draft={draft}
                onToggleHoliday={handleToggleHoliday}
                onUpdateHourRow={handleUpdateHourRow}
                onAddHolidayException={handleAddHolidayException}
              />
            </AdminStaggerItem>
          </AdminStaggerGrid>

          <LiveStorePreviewCard draft={draft} isDirty={isDirty} />
        </div>

        {/* Add New Branch Modal */}
        <Modal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          title="Add New Pharmacy Branch"
          description="Create a new retail branch with independent address, licence number, and operating hours."
          maxWidth={600}
        >
          <form onSubmit={handleCreateBranchSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="new-branch-short"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Branch Short Name *
                </label>
                <input
                  id="new-branch-short"
                  type="text"
                  required
                  placeholder="e.g. Hauz Khas Enclave"
                  value={newBranchForm.shortName}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, shortName: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="new-branch-dl"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Form 20 Drug Licence No.
                </label>
                <input
                  id="new-branch-dl"
                  type="text"
                  value={newBranchForm.licenceNo}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, licenceNo: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="new-branch-address"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Licensed Shop Address *
              </label>
              <input
                id="new-branch-address"
                type="text"
                required
                placeholder="Shop no., floor, market block"
                value={newBranchForm.address}
                onChange={(e) =>
                  setNewBranchForm((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="new-branch-city"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  City, State &amp; PIN
                </label>
                <input
                  id="new-branch-city"
                  type="text"
                  value={newBranchForm.cityStatePin}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, cityStatePin: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="new-branch-phone"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Counter Phone
                </label>
                <input
                  id="new-branch-phone"
                  type="tel"
                  value={newBranchForm.phone}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="new-branch-landmark"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Landmark
                </label>
                <input
                  id="new-branch-landmark"
                  type="text"
                  placeholder="Near Metro Gate / Hospital"
                  value={newBranchForm.landmark}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, landmark: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="new-branch-coords"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  GPS Coordinates
                </label>
                <input
                  id="new-branch-coords"
                  type="text"
                  value={newBranchForm.coordsDisplay}
                  onChange={(e) =>
                    setNewBranchForm((prev) => ({ ...prev, coordsDisplay: e.target.value }))
                  }
                  className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
              <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                <Plus size={15} aria-hidden="true" />
                <span>Create Branch</span>
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Branch Confirmation Modal */}
        <Modal
          open={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title="Remove Pharmacy Branch"
          description="This removes the selected secondary branch from your demo store list."
          maxWidth={460}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDeleteBranch}>
                Delete Branch
              </Button>
            </>
          }
        >
          <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
            Are you sure you want to delete{' '}
            <strong>{activeBranch.shortName || activeBranch.name}</strong>? Your primary flagship
            branch will remain active automatically.
          </p>
        </Modal>
      </div>
    </PageTransition>
  );
}
