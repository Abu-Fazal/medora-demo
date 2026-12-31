import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { ExternalLink, FileSpreadsheet, Layers, Pill, Plus } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, inventoryService, medicineService, pricingService } from '../../services';
import { MOTION_EASE, MOTION_SPRING, PageTransition, TextMaskReveal } from '../../shared/animations';
import { Button, Modal, RoleAccessBanner } from '../../shared/ui';
import MedicineFiltersBar from './components/admin/MedicineFiltersBar';
import MedicineCatalogTable from './components/admin/MedicineCatalogTable';
import MedicineEditorDrawer from './components/admin/MedicineEditorDrawer';
import CsvImportModal from './components/admin/CsvImportModal';
import CategoriesCrudPanel from './components/admin/CategoriesCrudPanel';

const EMPTY_FILTERS = {
  categoryId: 'ALL',
  dosageForm: 'ALL',
  schedule: 'ALL',
  manufacturer: 'ALL',
  availability: 'ALL',
  stockStatus: 'ALL',
  storageType: 'ALL'
};

export default function AdminMedicinesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('medicines');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [csvOpen, setCsvOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);

  const { allMedicines, categories, session } = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.CATEGORIES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.AUTH_SESSION],
    () => ({
      allMedicines: medicineService.listAdminMedicines(),
      categories: medicineService.listCategories(),
      session: authService.getSession()
    })
  );

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canEditMeds = authService.canAccess('medicines', 'Edit');
  const canDeleteMeds = authService.canAccess('medicines', 'Full');

  // Sync topbar global search (?q=) and quick Add Medicine (?action=add)
  useEffect(() => {
    const qParam = searchParams.get('q');
    const actionParam = searchParams.get('action');
    if (qParam !== null) {
      setQuery(qParam);
      setActiveTab('medicines');
    }
    if (actionParam === 'add') {
      setActiveTab('medicines');
      setEditingMedicine(null);
      setDrawerOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const dosageForms = useMemo(
    () => [...new Set(allMedicines.map((m) => m.dosageForm).filter(Boolean))].sort(),
    [allMedicines]
  );

  const manufacturers = useMemo(
    () => [...new Set(allMedicines.map((m) => m.manufacturer).filter(Boolean))].sort(),
    [allMedicines]
  );

  const filteredMedicines = useMemo(() => {
    const engineFilters = {};
    if (filters.categoryId !== 'ALL') engineFilters.categoryId = [filters.categoryId];
    if (filters.dosageForm !== 'ALL') engineFilters.dosageForm = [filters.dosageForm];
    if (filters.schedule !== 'ALL') engineFilters.schedule = [filters.schedule];
    if (filters.manufacturer !== 'ALL') engineFilters.manufacturer = [filters.manufacturer];
    if (filters.stockStatus !== 'ALL') engineFilters.stockStatus = [filters.stockStatus];
    if (filters.storageType !== 'ALL') engineFilters.storageType = [filters.storageType];

    let rows = medicineService.searchAndFilter({
      query,
      filters: engineFilters,
      sortBy: 'NAME_ASC',
      publicOnly: false
    });

    if (filters.availability === 'AVAILABLE') {
      rows = rows.filter((m) => m.isAvailable !== false);
    } else if (filters.availability === 'UNAVAILABLE') {
      rows = rows.filter((m) => m.isAvailable === false);
    }

    return rows;
  }, [allMedicines, query, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setQuery('');
    setFilters(EMPTY_FILTERS);
  };

  const handleToggleSelect = (medicineId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(medicineId)) next.delete(medicineId);
      else next.add(medicineId);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const visibleIds = filteredMedicines.map((m) => m.medicineId);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleIds));
    }
  };

  const handleToggleAvailability = (med) => {
    const nextAvail = med.isAvailable === false;
    const res = medicineService.updateMedicine(med.medicineId, { isAvailable: nextAvail });
    if (res.ok) {
      toast.success(
        nextAvail ? `${med.name} marked Available` : `${med.name} marked Unavailable`
      );
    }
  };

  const handleTogglePublicVisible = (med) => {
    const nextPublic = med.publicVisible === false;
    const res = medicineService.updateMedicine(med.medicineId, { publicVisible: nextPublic });
    if (res.ok) {
      toast.success(
        nextPublic ? `${med.name} live on /medicines` : `${med.name} hidden from /medicines`
      );
    }
  };

  const handleOpenAdd = () => {
    setEditingMedicine(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (med) => {
    setEditingMedicine(med);
    setDrawerOpen(true);
  };

  const handleSaveMedicine = (payload) => {
    if (editingMedicine) {
      const res = medicineService.updateMedicine(editingMedicine.medicineId, {
        name: payload.name,
        brandName: payload.brandName,
        genericName: payload.genericName,
        manufacturer: payload.manufacturer,
        categoryId: payload.categoryId,
        strength: payload.strength,
        dosageForm: payload.dosageForm,
        packSize: payload.packSize,
        schedule: payload.schedule,
        storageType: payload.storageType,
        storageInstructions: payload.storageInstructions,
        imageUrl: payload.imageUrl,
        overview: payload.overview,
        dosageGuidance: payload.dosageGuidance,
        safetyWarnings: payload.safetyWarnings,
        isAvailable: payload.isAvailable,
        publicVisible: payload.publicVisible,
        featured: payload.featured
      });

      // Sync pricing if MRP or consumer selling price changed
      if (
        Number(payload.mrp) !== Number(editingMedicine.mrp) ||
        Number(payload.consumerSellingPrice) !== Number(editingMedicine.consumerSellingPrice)
      ) {
        pricingService.updatePrice(
          editingMedicine.medicineId,
          {
            mrp: payload.mrp,
            consumerSellingPrice: payload.consumerSellingPrice,
            ptr: editingMedicine.ptr || Math.round(payload.mrp * 0.72 * 100) / 100,
            ptc: editingMedicine.ptc || Math.round(payload.mrp * 0.85 * 100) / 100
          },
          { reason: 'Updated via Medicine Catalog Drawer' }
        );
      }

      // Sync primary batch if qty/batch/expiry changed
      const existingBatches = inventoryService
        .listBatches()
        .filter((b) => b.medicineId === editingMedicine.medicineId);
      if (existingBatches[0]) {
        const primaryBatch = existingBatches[0];
        if (
          Number(payload.qty) !== Number(primaryBatch.qty) ||
          payload.batchNo !== primaryBatch.batchNo ||
          payload.expiryDate !== primaryBatch.expiryDate ||
          payload.rackLocation !== primaryBatch.rackLocation
        ) {
          inventoryService.updateBatch(primaryBatch.batchId, {
            qty: payload.qty,
            batchNo: payload.batchNo || primaryBatch.batchNo,
            expiryDate: payload.expiryDate || primaryBatch.expiryDate,
            rackLocation: payload.rackLocation || primaryBatch.rackLocation
          });
        }
      }

      if (res.ok) {
        setDrawerOpen(false);
        setEditingMedicine(null);
        toast.success(`Saved & synced ${payload.name} to catalog`);
      }
      return;
    }

    const res = medicineService.createMedicine(payload);
    if (res.ok) {
      setDrawerOpen(false);
      toast.success(`Added ${payload.name} (${payload.strength}) to catalog`);
    }
  };

  const handleConfirmDeleteSingle = () => {
    if (!deleteTarget) return;
    if (!canDeleteMeds) {
      toast.error('Only Super Admin can delete medicines from catalog.');
      setDeleteTarget(null);
      return;
    }
    const res = medicineService.removeMedicine(deleteTarget.medicineId);
    if (res.ok) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.medicineId);
        return next;
      });
      toast.success(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const handleBulkAction = (actionType) => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;

    if (actionType === 'DELETE') {
      if (!canDeleteMeds) {
        toast.error('Only Super Admin can bulk-delete medicines.');
        return;
      }
      setBulkDeleteConfirmOpen(true);
      return;
    }
    if (!canEditMeds) {
      toast.error('Your current role cannot modify catalog records.');
      return;
    }

    for (const id of ids) {
      if (actionType === 'AVAILABLE') {
        medicineService.updateMedicine(id, { isAvailable: true });
      } else if (actionType === 'UNAVAILABLE') {
        medicineService.updateMedicine(id, { isAvailable: false });
      } else if (actionType === 'HIDE_PUBLIC') {
        medicineService.updateMedicine(id, { publicVisible: false });
      }
    }

    const label =
      actionType === 'AVAILABLE'
        ? 'marked Available'
        : actionType === 'UNAVAILABLE'
        ? 'marked Unavailable'
        : 'hidden from public /medicines';

    toast.success(`${ids.length} medicine${ids.length === 1 ? '' : 's'} ${label}`);
    setSelectedIds(new Set());
  };

  const handleConfirmBulkDelete = () => {
    const ids = [...selectedIds];
    for (const id of ids) {
      medicineService.removeMedicine(id);
    }
    setSelectedIds(new Set());
    setBulkDeleteConfirmOpen(false);
    toast.success(`Deleted ${ids.length} selected medicine${ids.length === 1 ? '' : 's'}`);
  };

  const handleCommitCsvImport = (validRows) => {
    const res = inventoryService.importCsvRows(validRows);
    if (res.ok) {
      toast.success(`Imported ${res.importedCount} medicine SKU(s) via CSV`);
    }
  };

  const handleCreateCategory = (payload) => {
    const res = medicineService.createCategory(payload);
    if (res.ok) toast.success(`Created category "${payload.name}"`);
  };

  const handleUpdateCategory = (categoryId, patch) => {
    const res = medicineService.updateCategory(categoryId, patch);
    if (res.ok) toast.success('Updated category settings');
  };

  const handleDeleteCategory = (categoryId, name) => {
    if (!canDeleteMeds) {
      toast.error('Only Super Admin can delete therapeutic categories.');
      return;
    }
    const res = medicineService.removeCategory(categoryId);
    if (res.ok) toast.success(`Removed category "${name}"`);
  };

  const tabs = [
    { key: 'medicines', label: 'All Medicines', count: allMedicines.length, icon: Pill },
    { key: 'categories', label: 'Categories', count: categories.length, icon: Layers }
  ];

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-5">
        {!canDeleteMeds && (
          <RoleAccessBanner
            moduleLabel="Medicines Catalog"
            currentRole={currentRole}
            accessLevel={canEditMeds ? 'Edit' : 'View'}
            requiredAction="delete medicines or categories"
          />
        )}

        {/* Internal Section Tabs: All Medicines | Categories */}
        <div className="border-b border-border-architectural flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Medicine Management Tabs" className="flex items-center gap-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`adm-press relative pb-3 font-label text-label-md font-semibold inline-flex items-center gap-2 bg-transparent border-0 cursor-pointer ${
                    isActive ? 'text-ink-charcoal' : 'text-muted-slate hover:text-ink-charcoal'
                  }`}
                >
                  <Icon
                    size={15}
                    className={isActive ? 'text-primary' : 'text-muted-slate'}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-stone-surface text-muted-slate font-label text-[11px] tabular-nums">
                    {tab.count}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="admin-medicines-tab-indicator"
                      transition={MOTION_SPRING}
                      className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pb-3 flex flex-wrap items-center gap-4 font-label text-label-sm">
            <Link
              to={ADMIN_ROUTES.PRICING}
              className="group inline-flex items-center gap-1 text-muted-slate hover:text-primary transition-colors"
            >
              <span>Manage Pricing</span>
              <span aria-hidden="true" className="adm-arrow">→</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.MEDICINES}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <span>Public /medicines</span>
              <ExternalLink size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* TAB 1: ALL MEDICINES */}
        {activeTab === 'medicines' ? (
          <motion.section
            key="medicines-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="flex flex-col gap-5"
          >
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="min-w-0">
                <TextMaskReveal immediate>
                  <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                    Medicine Catalog Management
                  </h1>
                </TextMaskReveal>
                <p className="font-label text-label-md text-muted-slate tabular-nums mt-1">
                  {allMedicines.length} SKUs synced with public website · Internal batch &amp;
                  pricing linked
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Button variant="secondary" size="md" onClick={() => setCsvOpen(true)}>
                  <FileSpreadsheet size={16} className="text-primary" aria-hidden="true" />
                  <span>Excel / CSV Bulk Upload</span>
                </Button>
                <Button variant="accent" size="md" onClick={handleOpenAdd}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Add Medicine</span>
                </Button>
              </div>
            </div>

            {/* Search & Multi-Facet Filter Bar */}
            <MedicineFiltersBar
              query={query}
              onQueryChange={setQuery}
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              categories={categories}
              dosageForms={dosageForms}
              manufacturers={manufacturers}
              totalCount={allMedicines.length}
              filteredCount={filteredMedicines.length}
            />

            {/* High-Density Medicine Table + Bulk Bar */}
            <MedicineCatalogTable
              medicines={filteredMedicines}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              onClearSelection={() => setSelectedIds(new Set())}
              onToggleAvailability={handleToggleAvailability}
              onTogglePublicVisible={handleTogglePublicVisible}
              onEdit={handleOpenEdit}
              onDelete={setDeleteTarget}
              onBulkAction={handleBulkAction}
              onResetFilters={handleResetFilters}
            />
          </motion.section>
        ) : (
          /* TAB 2: CATEGORIES CRUD */
          <motion.div
            key="categories-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
          >
            <CategoriesCrudPanel
              categories={categories}
              onCreateCategory={handleCreateCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          </motion.div>
        )}

        {/* Slide-Over Add / Edit Medicine Drawer */}
        <MedicineEditorDrawer
          open={drawerOpen}
          editingMedicine={editingMedicine}
          categories={categories}
          onClose={() => {
            setDrawerOpen(false);
            setEditingMedicine(null);
          }}
          onSave={handleSaveMedicine}
        />

        {/* PapaParse CSV Bulk Import Modal */}
        <CsvImportModal
          open={csvOpen}
          onClose={() => setCsvOpen(false)}
          onCommitImport={handleCommitCsvImport}
        />

        {/* Single Medicine Delete Confirmation Modal */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Medicine SKU"
          description="This removes the medicine along with its linked batches and pricing record."
          maxWidth={460}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDeleteSingle}>
                Delete Medicine
              </Button>
            </>
          }
        >
          {deleteTarget && (
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Permanently delete <strong>{deleteTarget.name}</strong> ({deleteTarget.strength})
              from your pharmacy catalog?
            </p>
          )}
        </Modal>

        {/* Bulk Delete Confirmation Modal */}
        <Modal
          open={bulkDeleteConfirmOpen}
          onClose={() => setBulkDeleteConfirmOpen(false)}
          title={`Delete ${selectedIds.size} Selected Medicines`}
          description="All selected SKUs and their linked inventory batches will be removed."
          maxWidth={460}
          footer={
            <>
              <Button variant="secondary" onClick={() => setBulkDeleteConfirmOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmBulkDelete}>
                Delete {selectedIds.size} SKUs
              </Button>
            </>
          }
        >
          <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
            Are you sure you want to remove <strong>{selectedIds.size}</strong> selected medicine
            record{selectedIds.size === 1 ? '' : 's'} from your catalog?
          </p>
        </Modal>
      </div>
    </PageTransition>
  );
}
