import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Info, Percent, Upload } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, medicineService, pricingService } from '../../services';
import {
  AdminStaggerGrid,
  AdminStaggerItem,
  PageTransition,
  TextMaskReveal
} from '../../shared/animations';
import { Button, RoleAccessBanner } from '../../shared/ui';
import PricingLedgerTable from './components/PricingLedgerTable';
import EditPriceModal from './components/EditPriceModal';
import PriceHistoryDrawer from './components/PriceHistoryDrawer';
import BulkDiscountModal from './components/BulkDiscountModal';
import ManufacturerPriceListModal from './components/ManufacturerPriceListModal';

export default function AdminPricingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [editingItem, setEditingItem] = useState(null);
  const [historyMedId, setHistoryMedId] = useState(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [rateListModalOpen, setRateListModalOpen] = useState(false);

  const { pricingItems, priceHistory, categories, session } = useServiceData(
    [
      ENTITIES.PRICING,
      ENTITIES.PRICE_HISTORY,
      ENTITIES.MEDICINES,
      ENTITIES.CATEGORIES,
      ENTITIES.AUTH_SESSION
    ],
    () => ({
      pricingItems: pricingService.list(),
      priceHistory: pricingService.getHistory(),
      categories: medicineService.listCategories(),
      session: authService.getSession()
    })
  );

  const actorName = session?.user?.name || 'Dr. R. K. Verma';
  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canViewPricing = authService.canAccess('pricing', 'View');
  const canEditPricing = authService.canAccess('pricing', 'Edit');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pricingItems.filter((row) => {
      if (selectedCategory !== 'ALL' && row.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        String(row.medicineName || '').toLowerCase().includes(q) ||
        String(row.brandName || '').toLowerCase().includes(q) ||
        String(row.manufacturer || '').toLowerCase().includes(q)
      );
    });
  }, [pricingItems, searchQuery, selectedCategory]);

  const activeHistoryItem = useMemo(
    () => pricingItems.find((p) => p.medicineId === historyMedId) || null,
    [pricingItems, historyMedId]
  );

  const activeMedHistory = useMemo(
    () => (historyMedId ? priceHistory.filter((h) => h.medicineId === historyMedId) : []),
    [priceHistory, historyMedId]
  );

  const avgDiscount = useMemo(() => {
    if (pricingItems.length === 0) return 0;
    const sum = pricingItems.reduce((acc, p) => acc + (Number(p.discountPercent) || 0), 0);
    return (sum / pricingItems.length).toFixed(1);
  }, [pricingItems]);

  const handleSavePrice = (medicineId, input, reason) => {
    const res = pricingService.updatePrice(medicineId, input, {
      changedBy: actorName,
      reason
    });
    if (res.ok) {
      setEditingItem(null);
      if (res.diff) {
        toast.success(
          `Updated price (₹${res.diff.oldSelling} → ₹${res.diff.newSelling}) & logged audit diff`
        );
      } else {
        toast.success('Pricing metadata saved (no numeric change)');
      }
    }
    return res;
  };

  const handleApplyBulkDiscount = ({ categoryId, discountPercent, reason }) => {
    const res = pricingService.applyBulkDiscount({ categoryId, discountPercent, reason });
    if (res.ok) {
      toast.success(
        `Applied ${discountPercent}% discount across ${res.updatedCount} SKU(s)`
      );
    } else {
      toast.error(res.error || 'Could not apply bulk discount.');
    }
  };

  const handleAttachRateSheet = (manufacturer, fileUrl) => {
    const matching = pricingItems.filter((p) => p.manufacturer === manufacturer);
    let updated = 0;
    for (const item of matching) {
      const res = pricingService.updatePrice(
        item.medicineId,
        {
          mrp: item.mrp,
          consumerSellingPrice: item.consumerSellingPrice,
          ptr: item.ptr,
          ptc: item.ptc,
          discountPercent: item.discountPercent,
          manufacturerPriceListUrl: fileUrl
        },
        { changedBy: actorName, reason: `Attached ${manufacturer} rate sheet` }
      );
      if (res.ok) updated++;
    }
    toast.success(`Attached ${fileUrl.split('/').pop()} to ${updated} ${manufacturer} SKU(s)`);
  };

  const handleImportPriceCsv = (updates, fileUrl) => {
    let applied = 0;
    for (const u of updates) {
      const res = pricingService.updatePrice(
        u.medicineId,
        {
          mrp: u.mrp,
          consumerSellingPrice: u.consumerSellingPrice,
          ptr: u.ptr,
          ptc: u.ptc,
          manufacturerPriceListUrl: fileUrl
        },
        { changedBy: actorName, reason: `Manufacturer CSV import (${fileUrl.split('/').pop()})` }
      );
      if (res.ok) applied++;
    }
    toast.success(`Applied ${applied} price update(s) from manufacturer CSV`);
  };

  const handleExportPricingCsv = () => {
    const header =
      'medicineId,medicineName,manufacturer,mrp,consumerSellingPrice,ptr,ptc,discountPercent,lastUpdatedAt';
    const rows = filteredItems.map((p) =>
      [
        p.medicineId,
        `"${String(p.medicineName || '').replace(/"/g, '""')}"`,
        `"${String(p.manufacturer || '').replace(/"/g, '""')}"`,
        p.mrp,
        p.consumerSellingPrice,
        p.ptr,
        p.ptc,
        p.discountPercent,
        p.lastUpdatedAt
      ].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medora_pricing_ledger_2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredItems.length} pricing rows to CSV`);
  };

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-5">
        {/* 1. Page Header & Top Action Controls */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Medicine Pricing &amp; Price Lists
              </h1>
            </TextMaskReveal>
            <p className="font-label text-label-md text-muted-slate tabular-nums mt-1">
              MRP, hospital pharmacy pricing (PTR / PTC), discounts &amp; immutable audit history
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="md"
              disabled={!canEditPricing}
              onClick={() => setRateListModalOpen(true)}
            >
              <Upload size={15} className="text-primary" aria-hidden="true" />
              <span>Upload Manufacturer Price List</span>
            </Button>

            <Button
              variant="secondary"
              size="md"
              disabled={!canEditPricing}
              onClick={() => setBulkModalOpen(true)}
            >
              <Percent size={15} className="text-amber-turmeric" aria-hidden="true" />
              <span>Bulk Discount Rules</span>
            </Button>

            <Button variant="accent" size="md" onClick={handleExportPricingCsv}>
              <Download size={15} aria-hidden="true" />
              <span>Export Pricing</span>
            </Button>
          </div>
        </div>

        {!canEditPricing && (
          <RoleAccessBanner
            moduleLabel="Pricing & Discounts"
            currentRole={currentRole}
            accessLevel={canViewPricing ? 'View' : 'None'}
            requiredAction="edit MRP/selling prices, run bulk discounts, or import rate sheets"
          />
        )}

        <AdminStaggerGrid stagger={0.05} className="flex flex-col gap-5">
          {/* 2. Cerulean Compliance Notice Banner + Live Summary Metrics */}
          <AdminStaggerItem>
            <div className="adm-card bg-cerulean-tint border border-cerulean-blue/35 hover:border-cerulean-blue/60 rounded-lg px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Info size={17} className="text-cerulean-blue shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span className="font-label text-label-md text-on-cerulean-tint leading-snug">
                  Note: Manufacturer price list disclosure applicability flagged for verification.
                  Internal PTR / PTC values are automatically stripped from public views.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 tabular-nums">
                <span className="px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold text-ink-charcoal">
                  Avg Discount: {avgDiscount}%
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold text-primary">
                  {priceHistory.length} Audit Snapshots
                </span>
              </div>
            </div>
          </AdminStaggerItem>

          {/* 3. High-Density Pricing Ledger Table */}
          <AdminStaggerItem>
            <PricingLedgerTable
              items={filteredItems}
              categories={categories}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              activeHistoryMedId={historyMedId}
              onEditPrice={(row) => {
                if (!canEditPricing) {
                  toast.error('Your current role cannot edit medicine prices.');
                  return;
                }
                setEditingItem(row);
              }}
              onOpenHistory={(row) => setHistoryMedId(row.medicineId)}
              onResetFilters={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
            />
          </AdminStaggerItem>
        </AdminStaggerGrid>

        {/* Edit Price Modal */}
        <EditPriceModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={handleSavePrice}
        />

        {/* Immutable Price History Slide-Over Drawer (Mini Recharts Line + Diff Audit Table) */}
        <PriceHistoryDrawer
          item={activeHistoryItem}
          history={activeMedHistory}
          onClose={() => setHistoryMedId(null)}
          onEditPrice={setEditingItem}
        />

        {/* Bulk Discount Rules Modal */}
        <BulkDiscountModal
          open={bulkModalOpen}
          categories={categories}
          pricingItems={pricingItems}
          onClose={() => setBulkModalOpen(false)}
          onApplyBulkDiscount={handleApplyBulkDiscount}
        />

        {/* Manufacturer Price List Upload Modal */}
        <ManufacturerPriceListModal
          open={rateListModalOpen}
          pricingItems={pricingItems}
          onClose={() => setRateListModalOpen(false)}
          onAttachRateSheet={handleAttachRateSheet}
          onImportPriceCsv={handleImportPriceCsv}
        />
      </div>
    </PageTransition>
  );
}
