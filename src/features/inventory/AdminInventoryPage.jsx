import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Building2, FileSpreadsheet, Plus } from 'lucide-react';
import { ENTITIES, EXPIRY_BUCKETS, STOCK_STATUS } from '../../core/config/constants';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  auditService,
  authService,
  inventoryService,
  medicineService,
  storeService
} from '../../services';
import { PageTransition, TextMaskReveal } from '../../shared/animations';
import { Button, Modal, RoleAccessBanner } from '../../shared/ui';
import CsvImportModal from '../medicines/components/admin/CsvImportModal';
import WeeklyComplianceBar from './components/WeeklyComplianceBar';
import StatusFilterTabs from './components/StatusFilterTabs';
import BulkStockUpdateBar from './components/BulkStockUpdateBar';
import FefoBatchTable from './components/FefoBatchTable';
import BatchFormModal from './components/BatchFormModal';
import BottomAuditAndColdChain from './components/BottomAuditAndColdChain';

export default function AdminInventoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusTab, setStatusTab] = useState('ALL');
  const [branchScope, setBranchScope] = useState('ACTIVE');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [csvOpen, setCsvOpen] = useState(false);

  const { allBatches, medicines, settings, branch, branches, auditLogs, session } = useServiceData(
    [
      ENTITIES.BATCHES,
      ENTITIES.MEDICINES,
      ENTITIES.SETTINGS,
      ENTITIES.BRANCHES,
      ENTITIES.AUDIT_LOGS,
      ENTITIES.AUTH_SESSION
    ],
    () => ({
      allBatches: inventoryService.listBatches(),
      medicines: medicineService.listAdminMedicines(),
      settings: storeService.getSettings(),
      branch: storeService.getActiveBranch(),
      branches: storeService.listBranches(),
      auditLogs: auditService.list(30),
      session: authService.getSession()
    })
  );

  const resolvedBranchId =
    branchScope === 'ACTIVE' ? branch?.branchId || 'ALL' : branchScope;

  const batches = useMemo(() => {
    if (!resolvedBranchId || resolvedBranchId === 'ALL') return allBatches;
    return allBatches.filter((b) => (b.branchId || 'branch_gk2') === resolvedBranchId);
  }, [allBatches, resolvedBranchId]);

  const counts = useMemo(
    () => ({
      total: batches.length,
      inStock: batches.filter((b) => b.stockStatus === STOCK_STATUS.IN_STOCK).length,
      lowStock: batches.filter((b) => b.stockStatus === STOCK_STATUS.LOW_STOCK).length,
      expiring30: batches.filter(
        (b) =>
          b.expiryBucket === EXPIRY_BUCKETS.CRITICAL ||
          b.expiryBucket === EXPIRY_BUCKETS.EXPIRED
      ).length,
      outOfStock: batches.filter((b) => b.stockStatus === STOCK_STATUS.OUT_OF_STOCK).length
    }),
    [batches]
  );

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canEditStock = authService.canAccess('stock', 'Edit');
  const canDeleteStock = authService.canAccess('stock', 'Full');

  // Open CSV Import Modal (?tab=import) or prefill Global Search (?q=)
  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
      setBranchScope('ALL');
    }
    if (searchParams.get('tab') === 'import') {
      if (canEditStock) setCsvOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('tab');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, canEditStock]);

  const filteredBatches = useMemo(() => {
    let list = batches;

    if (statusTab === 'IN_STOCK') {
      list = list.filter((b) => b.stockStatus === STOCK_STATUS.IN_STOCK);
    } else if (statusTab === 'LOW_STOCK') {
      list = list.filter((b) => b.stockStatus === STOCK_STATUS.LOW_STOCK);
    } else if (statusTab === 'EXPIRING_30') {
      list = list.filter(
        (b) =>
          b.expiryBucket === EXPIRY_BUCKETS.CRITICAL ||
          b.expiryBucket === EXPIRY_BUCKETS.EXPIRED
      );
    } else if (statusTab === 'OUT_OF_STOCK') {
      list = list.filter((b) => b.stockStatus === STOCK_STATUS.OUT_OF_STOCK);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (b) =>
          String(b.medicineName || '').toLowerCase().includes(q) ||
          String(b.batchNo || '').toLowerCase().includes(q) ||
          String(b.rackLocation || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [batches, statusTab, searchQuery]);

  const handleToggleSelect = (batchId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(batchId)) next.delete(batchId);
      else next.add(batchId);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const visibleIds = filteredBatches.map((b) => b.batchId);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    setSelectedIds(allSelected ? new Set() : new Set(visibleIds));
  };

  const handleStepQty = (batch, delta) => {
    if (!canEditStock) {
      toast.error('Your current role cannot modify batch quantities.');
      return;
    }
    const res = inventoryService.stepBatchQty(batch.batchId, delta);
    if (res.ok && res.data) {
      toast.success(`${batch.batchNo}: qty ${res.data.qty}`);
    }
  };

  const handleMarkWeeklyDone = () => {
    if (!canEditStock) {
      toast.error('Your current role cannot update weekly stock compliance.');
      return;
    }
    inventoryService.markWeeklyAuditDone();
    toast.success('Weekly stock audit marked Completed & synced to Dashboard');
  };

  const handleResetWeeklyStatus = () => {
    if (!canEditStock) {
      toast.error('Your current role cannot update weekly stock compliance.');
      return;
    }
    storeService.updateSettings(
      { weeklyAuditStatus: 'PENDING' },
      'Re-opened weekly stock audit for review'
    );
    toast.success('Weekly stock audit re-opened as Pending');
  };

  const handleApplyBulk = ({ qty, expiryDate, setOutOfStock }) => {
    if (!canEditStock) {
      toast.error('Your current role cannot run bulk stock updates.');
      return;
    }
    const ids = [...selectedIds];
    const res = inventoryService.bulkUpdateBatches(ids, { qty, expiryDate, setOutOfStock });
    if (res.ok) {
      setSelectedIds(new Set());
      toast.success(`Applied bulk stock update to ${res.count} batch${res.count === 1 ? '' : 'es'}`);
    }
  };

  const handleOpenCreateBatch = () => {
    if (!canEditStock) {
      toast.error('Your current role cannot log new stock batches.');
      return;
    }
    setEditingBatch(null);
    setBatchModalOpen(true);
  };

  const handleOpenEditBatch = (batch) => {
    if (!canEditStock) {
      toast.error('Your current role cannot edit stock batches.');
      return;
    }
    setEditingBatch(batch);
    setBatchModalOpen(true);
  };

  const handleSaveBatch = (payload) => {
    if (editingBatch) {
      const res = inventoryService.updateBatch(editingBatch.batchId, payload);
      if (res.ok) {
        setBatchModalOpen(false);
        setEditingBatch(null);
        toast.success(`Updated batch ${payload.batchNo} (qty ${payload.qty})`);
      }
      return;
    }

    const targetBranchId =
      branchScope === 'ALL'
        ? branch?.branchId || 'branch_gk2'
        : branchScope === 'ACTIVE'
        ? branch?.branchId || 'branch_gk2'
        : branchScope;
    const res = inventoryService.createBatch({ ...payload, branchId: targetBranchId });
    if (res.ok) {
      setBatchModalOpen(false);
      toast.success(`Logged new batch ${payload.batchNo} into FEFO inventory`);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (!canDeleteStock) {
      toast.error('Your current role cannot delete inventory batches.');
      setDeleteTarget(null);
      return;
    }
    const res = inventoryService.removeBatch(deleteTarget.batchId);
    if (res.ok) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.batchId);
        return next;
      });
      toast.success(`Removed batch ${deleteTarget.batchNo}`);
      setDeleteTarget(null);
    }
  };

  const handleCommitCsvImport = (validRows) => {
    const res = inventoryService.importCsvRows(validRows);
    if (res.ok) {
      toast.success(`Imported ${res.importedCount} SKU & batch row(s) from CSV`);
    }
  };

  const handleLogFridgeTemp = (fridgeId, tempC) => {
    if (!branch?.branchId) return;
    const inRange = tempC >= 2 && tempC <= 8;
    const currentFridges = Array.isArray(branch.coldChainFridges) ? branch.coldChainFridges : [];
    const nextFridges = currentFridges.map((fr) =>
      fr.id === fridgeId
        ? {
            ...fr,
            tempC: Number(tempC.toFixed(1)),
            status: inRange ? 'OK' : 'ALERT',
            lastSynced: 'Just now'
          }
        : fr
    );

    const res = storeService.updateBranch(branch.branchId, { coldChainFridges: nextFridges });
    if (res.ok) {
      const targetName = currentFridges.find((f) => f.id === fridgeId)?.name || 'Cold-Chain Fridge';
      auditService.log({
        module: 'Inventory',
        action: 'UPDATE',
        entityId: fridgeId,
        summary: `Cold-chain ${targetName} logged at ${tempC.toFixed(1)}°C (${inRange ? 'OK' : 'ALERT'})`
      });
      if (inRange) {
        toast.success(`${targetName} logged ${tempC.toFixed(1)}°C (2°C–8°C OK)`);
      } else {
        toast.error(`Alert: ${targetName} at ${tempC.toFixed(1)}°C is outside 2°C–8°C band!`);
      }
    }
  };

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-5">
        {/* 1. Weekly Stock Update Compliance Bar */}
        <WeeklyComplianceBar
          settings={settings}
          onMarkWeeklyDone={handleMarkWeeklyDone}
          onResetWeeklyStatus={handleResetWeeklyStatus}
        />

        {/* 2. Page Header + CSV Upload + Log New Batch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Live Stock &amp; Batch Inventory
              </h1>
            </TextMaskReveal>
            <p className="font-label text-label-md text-muted-slate tabular-nums mt-1">
              Internal batch numbers, FEFO expiry tracking &amp; real-time shelf quantities
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded border border-border-architectural bg-card-surface px-3 h-10">
              <Building2 size={14} className="text-primary shrink-0" aria-hidden="true" />
              <select
                aria-label="Filter inventory batches by branch"
                value={branchScope}
                onChange={(e) => {
                  setBranchScope(e.target.value);
                  setSelectedIds(new Set());
                }}
                className="bg-transparent border-0 font-label text-label-sm text-ink-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ACTIVE">
                  Active: {branch?.shortName || branch?.name || 'Flagship'}
                </option>
                <option value="ALL">All Branches ({branches.length})</option>
                {branches
                  .filter((b) => b.branchId !== branch?.branchId)
                  .map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.shortName || b.name}
                    </option>
                  ))}
              </select>
            </div>

            <Button
              variant="secondary"
              size="md"
              disabled={!canEditStock}
              onClick={() => setCsvOpen(true)}
            >
              <FileSpreadsheet size={16} className="text-primary" aria-hidden="true" />
              <span>Excel / CSV Bulk Upload</span>
            </Button>
            <Button
              variant="accent"
              size="md"
              disabled={!canEditStock}
              onClick={handleOpenCreateBatch}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Log New Batch</span>
            </Button>
          </div>
        </div>

        {!canDeleteStock && (
          <RoleAccessBanner
            moduleLabel="Inventory / Stock"
            currentRole={currentRole}
            accessLevel={canEditStock ? 'Edit' : 'View'}
            requiredAction="delete stock batches"
          />
        )}

        {/* 3. Status Summary Filter Tabs (5 Clickable Cards) */}
        <StatusFilterTabs
          counts={counts}
          activeTab={statusTab}
          onSelectTab={setStatusTab}
        />

        {/* 4. Dark Pine Bulk Stock Update Bar */}
        <BulkStockUpdateBar
          selectedCount={selectedIds.size}
          onApplyBulk={handleApplyBulk}
          onClearSelection={() => setSelectedIds(new Set())}
        />

        {/* 5. FEFO Batch Inventory Table with Expiry Color Chips & Inline −/+ Stepper */}
        <FefoBatchTable
          batches={filteredBatches}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onStepQty={handleStepQty}
          onEditBatch={handleOpenEditBatch}
          onDeleteBatch={(batch) => {
            if (!canDeleteStock) {
              toast.error('Your current role cannot delete inventory batches.');
              return;
            }
            setDeleteTarget(batch);
          }}
          onResetFilters={() => {
            setStatusTab('ALL');
            setSearchQuery('');
          }}
        />

        {/* 6. Bottom Split: Recent Stock Adjustments Log + Cold-Chain Fridge Temp Widget */}
        <BottomAuditAndColdChain
          auditLogs={auditLogs}
          branch={branch}
          onLogFridgeTemp={handleLogFridgeTemp}
        />

        {/* Log / Update Batch Modal */}
        <BatchFormModal
          open={batchModalOpen}
          editingBatch={editingBatch}
          medicines={medicines}
          onClose={() => {
            setBatchModalOpen(false);
            setEditingBatch(null);
          }}
          onSave={handleSaveBatch}
        />

        {/* PapaParse CSV Bulk Import Modal */}
        <CsvImportModal
          open={csvOpen}
          onClose={() => setCsvOpen(false)}
          onCommitImport={handleCommitCsvImport}
        />

        {/* Delete Batch Confirmation Modal */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Inventory Batch"
          description="Public stock status for this medicine will automatically recalculate from remaining batches."
          maxWidth={440}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete Batch
              </Button>
            </>
          }
        >
          {deleteTarget && (
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Remove batch <strong className="tabular-nums">{deleteTarget.batchNo}</strong> (
              {deleteTarget.medicineName}, qty {deleteTarget.qty})?
            </p>
          )}
        </Modal>
      </div>
    </PageTransition>
  );
}
