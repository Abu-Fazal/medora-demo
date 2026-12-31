import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Grid2x2,
  Info,
  Search,
  SlidersHorizontal,
  Table2,
  X
} from 'lucide-react';
import { ENTITIES, STOCK_STATUS, STORAGE_TYPES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { paginate } from '../../core/algorithms/pagination.algo';
import { debounce } from '../../core/utils/debounce';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { inventoryService, medicineService, storeService } from '../../services';
import { CardReveal, CropTextReveal, CubertoButton, PageTransition } from '../../shared/animations';
import { Button, Drawer, EmptyState } from '../../shared/ui';
import CatalogFilterSidebar from './components/CatalogFilterSidebar';
import CatalogGridView from './components/CatalogGridView';
import CatalogTableView from './components/CatalogTableView';
import StoreCheckModal from './components/StoreCheckModal';
import ProcurementBanner from './components/ProcurementBanner';

const EMPTY_FILTERS = {
  stockStatus: [],
  schedule: [],
  storageType: [],
  dosageForm: [],
  categoryId: [],
  manufacturer: []
};

const PAGE_SIZE = 9;

const STOCK_LABELS = {
  [STOCK_STATUS.IN_STOCK]: 'In Stock',
  [STOCK_STATUS.LOW_STOCK]: 'Low Stock',
  [STOCK_STATUS.OUT_OF_STOCK]: 'On Request (24h)'
};

const STORAGE_LABELS = {
  [STORAGE_TYPES.ROOM]: 'Room Temp (<25°C)',
  [STORAGE_TYPES.COLD]: 'Cold Chain (2–8°C)'
};

const SCHEDULE_LABELS = {
  OTC: 'OTC / No Rx',
  H: 'Schedule H / Rx',
  H1: 'Schedule H1'
};

export default function MedicinesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';

  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    categoryId: initialCategory ? [initialCategory] : []
  }));
  const [sortBy, setSortBy] = useState('STOCK_FIRST');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [storeCheckMed, setStoreCheckMed] = useState(null);
  const [procModalOpen, setProcModalOpen] = useState(false);

  // Sync incoming URL search params (e.g., navigating from Home search or Category Bento)
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const catParam = searchParams.get('category') || '';
    setInputQuery(qParam);
    setDebouncedQuery(qParam);
    setFilters((prev) => ({
      ...prev,
      categoryId: catParam ? [catParam] : []
    }));
    setPage(1);
  }, [searchParams]);

  // 120ms debounced search using core debounce utility
  const scheduleSearch = useMemo(
    () =>
      debounce((val) => {
        setDebouncedQuery(val.trim());
        setPage(1);
      }, 120),
    []
  );

  useEffect(() => () => scheduleSearch.cancel(), [scheduleSearch]);

  const handleQueryChange = (val) => {
    setInputQuery(val);
    scheduleSearch(val);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    scheduleSearch.cancel();
    const trimmed = inputQuery.trim();
    setDebouncedQuery(trimmed);
    setPage(1);
  };

  // Live service subscriptions (UI never touches localStorage directly)
  const allPublicMedicines = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.SETTINGS],
    () => medicineService.listPublicMedicines()
  );
  const categories = useServiceData([ENTITIES.CATEGORIES, ENTITIES.MEDICINES], () =>
    medicineService.listCategories({ publicOnly: true })
  );
  const facetCounts = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.CATEGORIES],
    () => medicineService.getFacetCounts()
  );
  const stockSummary = useServiceData([ENTITIES.BATCHES, ENTITIES.MEDICINES], () =>
    inventoryService.getSummaryCounts()
  );
  const branches = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.listBranches()
  );
  const activeBranch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  // Build dynamic facet option lists from live catalog
  const manufacturers = useMemo(() => {
    const set = new Set(allPublicMedicines.map((m) => m.manufacturer).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [allPublicMedicines]);

  const dosageForms = useMemo(() => {
    const set = new Set(allPublicMedicines.map((m) => m.dosageForm).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [allPublicMedicines]);

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.categoryId, c.name])),
    [categories]
  );

  // Run Inverted Index Search + Set-Based Multi-Facet Intersection (publicOnly: true strips qty/PTR/batch)
  const filteredMedicines = useMemo(
    () =>
      medicineService.searchAndFilter({
        query: debouncedQuery,
        filters,
        sortBy,
        publicOnly: true
      }),
    [debouncedQuery, filters, sortBy, allPublicMedicines]
  );

  const paged = useMemo(
    () => paginate(filteredMedicines, page, PAGE_SIZE),
    [filteredMedicines, page]
  );

  // Refresh ScrollTrigger when catalog height changes (ANIMATION.md rule)
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [filteredMedicines.length, viewMode, page]);

  const handleToggleFacet = (facet, value) => {
    setFilters((prev) => {
      const current = prev[facet] || [];
      const exists = current.includes(value);
      const next = exists ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [facet]: next };
    });
    setPage(1);
  };

  const handleResetAll = () => {
    scheduleSearch.cancel();
    setInputQuery('');
    setDebouncedQuery('');
    setFilters(EMPTY_FILTERS);
    setSortBy('STOCK_FIRST');
    setPage(1);
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true });
    }
  };

  // Build removable active filter chips
  const activeChips = useMemo(() => {
    const chips = [];
    if (debouncedQuery) {
      chips.push({
        id: `q_${debouncedQuery}`,
        label: `Search: "${debouncedQuery}"`,
        tone: 'stone',
        onRemove: () => {
          setInputQuery('');
          setDebouncedQuery('');
          setPage(1);
        }
      });
    }
    for (const val of filters.stockStatus) {
      chips.push({
        id: `stock_${val}`,
        label: STOCK_LABELS[val] || val,
        tone: val === STOCK_STATUS.IN_STOCK ? 'primary' : val === STOCK_STATUS.LOW_STOCK ? 'amber' : 'stone',
        onRemove: () => handleToggleFacet('stockStatus', val)
      });
    }
    for (const val of filters.schedule) {
      chips.push({
        id: `sch_${val}`,
        label: SCHEDULE_LABELS[val] || val,
        tone: val === 'OTC' ? 'primary' : 'terracotta',
        onRemove: () => handleToggleFacet('schedule', val)
      });
    }
    for (const val of filters.storageType) {
      chips.push({
        id: `st_${val}`,
        label: STORAGE_LABELS[val] || val,
        tone: val === STORAGE_TYPES.COLD ? 'cerulean' : 'stone',
        onRemove: () => handleToggleFacet('storageType', val)
      });
    }
    for (const val of filters.dosageForm) {
      chips.push({
        id: `df_${val}`,
        label: val,
        tone: 'stone',
        onRemove: () => handleToggleFacet('dosageForm', val)
      });
    }
    for (const val of filters.categoryId) {
      chips.push({
        id: `cat_${val}`,
        label: categoryNameMap.get(val) || val,
        tone: 'primary',
        onRemove: () => handleToggleFacet('categoryId', val)
      });
    }
    for (const val of filters.manufacturer) {
      chips.push({
        id: `mfr_${val}`,
        label: val,
        tone: 'stone',
        onRemove: () => handleToggleFacet('manufacturer', val)
      });
    }
    return chips;
  }, [debouncedQuery, filters, categoryNameMap]);

  const activeFilterCount =
    filters.stockStatus.length +
    filters.schedule.length +
    filters.storageType.length +
    filters.dosageForm.length +
    filters.categoryId.length +
    filters.manufacturer.length;

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    const topEl = document.getElementById('catalog');
    if (topEl) {
      if (window.__lenis) window.__lenis.scrollTo(topEl, { offset: -80 });
      else topEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const chipToneCls = {
    primary: 'bg-primary-tint text-on-primary-tint',
    amber: 'bg-amber-tint text-on-amber-tint',
    terracotta: 'bg-terracotta-tint text-on-terracotta-tint',
    cerulean: 'bg-cerulean-tint text-on-cerulean-tint',
    stone: 'bg-stone-surface text-ink-charcoal border border-border-architectural'
  };

  return (
    <PageTransition>
      <div id="catalog">
        {/* 1. Breadcrumb + Page Header + Omnibox Search Band */}
        <section className="bg-stone-surface border-b border-border-architectural">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-6 flex flex-col gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">Medicines &amp; Stock</span>
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <CropTextReveal
                    as="h1"
                    variant="heading"
                    immediate
                    delay={0.04}
                    text="Medicine & Live Stock Catalog"
                    accentPhrase="Live Stock"
                    accentClassName="text-primary"
                    className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal"
                  />
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm tabular-nums shrink-0">
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                    </span>
                    <span>Stock synced live · {allPublicMedicines.length} SKUs</span>
                  </span>
                </div>
              </div>

              {/* Grid vs Compact Table Toggle */}
              <div
                role="group"
                aria-label="Catalog view mode"
                className="inline-flex items-center bg-card-surface border border-border-architectural rounded-lg p-1 gap-1 shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change cursor-pointer border-0 ${
                    viewMode === 'grid'
                      ? 'bg-forest-pine text-on-forest-pine'
                      : 'bg-transparent text-muted-slate hover:text-ink-charcoal'
                  }`}
                >
                  <Grid2x2 size={14} aria-hidden="true" />
                  <span>Grid View</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-state-change cursor-pointer border-0 ${
                    viewMode === 'table'
                      ? 'bg-forest-pine text-on-forest-pine'
                      : 'bg-transparent text-muted-slate hover:text-ink-charcoal'
                  }`}
                >
                  <Table2 size={14} aria-hidden="true" />
                  <span>Compact Table</span>
                </button>
              </div>
            </div>

            {/* Omnibox Search Bar (Inverted-Index + 120ms Debounce) */}
            <CardReveal immediate delay={0.18} y={26} duration={1.25} className="w-full max-w-3xl">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row sm:items-center bg-card-surface border border-border-architectural hover:border-primary/60 rounded-xl p-2 sm:p-1.5 sm:pl-4 gap-2 focus-within:border-primary focus-within:shadow-focus transition-all"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0 px-1 sm:px-0">
                  <Search size={18} className="text-muted-slate shrink-0" aria-hidden="true" />
                  <input
                    id="catalog-search-input"
                    type="search"
                    value={inputQuery}
                    onChange={(e) => handleQueryChange(e.target.value)}
                    aria-label="Search by Brand Name, Salt Composition, or Manufacturer"
                    placeholder="Search by Brand Name, Salt Composition, or Manufacturer (e.g. Amoxycillin, GSK, Lantus)..."
                    className="w-full min-w-0 border-0 bg-transparent text-ink-charcoal placeholder:text-muted-slate font-body text-[14px] sm:text-body-md focus:outline-none py-1.5"
                  />
                  {inputQuery && (
                    <button
                      type="button"
                      aria-label="Clear catalog search"
                      onClick={() => {
                        scheduleSearch.cancel();
                        setInputQuery('');
                        setDebouncedQuery('');
                        setPage(1);
                      }}
                      className="p-1.5 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 cursor-pointer shrink-0"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <CubertoButton
                  type="submit"
                  variant="accent"
                  icon={<Search size={15} aria-hidden="true" />}
                  className="w-full sm:w-auto shrink-0 px-5 py-2.5 text-label-md"
                >
                  Filter Catalog
                </CubertoButton>
              </form>
            </CardReveal>
          </div>
        </section>

        {/* 2. Asymmetric 2-Column Layout (280px Sticky Filter Sidebar + Fluid Right Catalog) */}
        <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 lg:py-12">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            {/* Desktop Sticky Sidebar */}
            <aside
              aria-label="Catalog Filters"
              className="hidden lg:block w-[280px] xl:w-[296px] shrink-0 sticky top-[92px] bg-card-surface border border-border-architectural rounded-xl p-6 max-h-[calc(100vh-112px)] overflow-y-auto"
              data-lenis-prevent
            >
              <CardReveal immediate delay={0.22} y={24} duration={1.25}>
                <CatalogFilterSidebar
                  filters={filters}
                  onToggleFacet={handleToggleFacet}
                  onResetAll={handleResetAll}
                  facetCounts={facetCounts}
                  categories={categories}
                  manufacturers={manufacturers}
                  dosageForms={dosageForms}
                  activeFilterCount={activeFilterCount}
                />
              </CardReveal>
            </aside>

            {/* Fluid Right Catalog Column */}
            <div className="flex-1 min-w-0 w-full flex flex-col gap-6">
              {/* Mobile Filter Trigger + Active Filter Pills + Sort Select */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-card-surface border border-border-architectural rounded-lg px-4 py-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setMobileFiltersOpen(true)}
                  >
                    <SlidersHorizontal size={14} aria-hidden="true" />
                    <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                  </Button>

                  <span className="font-label text-label-sm text-muted-slate tabular-nums">
                    {paged.totalItems === 0
                      ? '0 matching SKUs'
                      : `Showing ${paged.startIndex}–${paged.endIndex} of ${paged.totalItems} SKUs`}
                  </span>

                  {activeChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={chip.onRemove}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer border-0 transition-opacity hover:opacity-85 ${
                        chipToneCls[chip.tone] || chipToneCls.stone
                      }`}
                    >
                      <span>{chip.label}</span>
                      <X size={12} aria-hidden="true" />
                    </button>
                  ))}

                  {activeChips.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="font-label text-label-sm text-primary hover:underline bg-transparent border-0 cursor-pointer px-1"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label htmlFor="catalog-sort" className="font-label text-label-sm text-muted-slate">
                    Sort by:
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    className="rounded border border-border-architectural bg-stone-surface font-label text-label-sm text-ink-charcoal py-1.5 pl-3 pr-7 focus:outline-none focus:border-primary focus:shadow-focus"
                  >
                    <option value="STOCK_FIRST">Stock Status (Live First)</option>
                    <option value="PRICE_ASC">Price: Low to High</option>
                    <option value="PRICE_DESC">Price: High to Low</option>
                    <option value="NAME_ASC">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>

              {/* Main Results: Empty State OR Grid / Table View */}
              {paged.items.length === 0 ? (
                <EmptyState
                  icon={<Search size={22} />}
                  title="No matching medicines found"
                  description="Try clearing a filter, searching by generic salt composition (e.g. Paracetamol, Amoxycillin), or request 24-hour special procurement."
                  action={
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <Button variant="primary" onClick={handleResetAll}>
                        Reset All Filters
                      </Button>
                      <Button variant="accent" onClick={() => setProcModalOpen(true)}>
                        Request Special Order
                      </Button>
                    </div>
                  }
                />
              ) : viewMode === 'table' ? (
                <CatalogTableView
                  items={paged.items}
                  onCheckStore={(med) => setStoreCheckMed(med)}
                />
              ) : (
                <CatalogGridView
                  items={paged.items}
                  onCheckStore={(med) => setStoreCheckMed(med)}
                />
              )}

              {/* Low-Stock & On-Request Policy Strip */}
              <CardReveal y={32} duration={1.25}>
                <div className="bg-amber-tint border border-border-architectural rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <Info size={18} className="text-on-amber-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                    <p className="font-body text-body-sm text-on-amber-tint leading-relaxed">
                      <strong>Low-Stock &amp; On-Request Policy:</strong> Items marked{' '}
                      <em>On Request</em> are sourced directly from authorized C&amp;F distributors
                      within 24 hours after Rx verification.
                    </p>
                  </div>
                  <span className="font-label text-label-sm font-semibold text-on-amber-tint tabular-nums shrink-0">
                    {stockSummary.lowStock || 0} Low-Stock Alert{stockSummary.lowStock === 1 ? '' : 's'}
                  </span>
                </div>
              </CardReveal>

              {/* Pagination Controls */}
              {paged.totalItems > 0 && (
                <nav
                  aria-label="Catalog Pagination"
                  className="flex flex-wrap items-center justify-between gap-4 pt-1"
                >
                  <span className="font-label text-label-sm text-muted-slate tabular-nums">
                    Page {paged.page} of {paged.totalPages} · {paged.totalItems} SKUs
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!paged.hasPrev}
                      onClick={() => handlePageChange(paged.page - 1)}
                      className="px-3.5 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm text-ink-charcoal transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Previous
                    </button>

                    {Array.from({ length: paged.totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={pageNum === paged.page ? 'page' : undefined}
                        onClick={() => handlePageChange(pageNum)}
                        className={`min-w-[36px] px-3 py-1.5 rounded font-label text-label-sm tabular-nums transition-colors cursor-pointer ${
                          pageNum === paged.page
                            ? 'bg-forest-pine text-on-forest-pine border border-forest-pine'
                            : 'bg-card-surface text-ink-charcoal border border-border-architectural hover:bg-stone-surface'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={!paged.hasNext}
                      onClick={() => handlePageChange(paged.page + 1)}
                      className="px-3.5 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm text-ink-charcoal transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </nav>
              )}

              {/* Special Procurement Banner + Working Modal */}
              <ProcurementBanner
                branch={activeBranch}
                openExternal={procModalOpen}
                onCloseExternal={() => setProcModalOpen(false)}
              />
            </div>
          </div>
        </section>

        {/* Mobile / Tablet Filter Drawer */}
        <Drawer
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          title="Filter Medicines"
          subtitle="Live Counter Catalog"
          width={360}
          footer={
            <div className="flex items-center justify-between w-full gap-3">
              <Button variant="secondary" onClick={handleResetAll}>
                Reset All
              </Button>
              <Button variant="primary" onClick={() => setMobileFiltersOpen(false)}>
                Show {filteredMedicines.length} SKUs
              </Button>
            </div>
          }
        >
          <CatalogFilterSidebar
            filters={filters}
            onToggleFacet={handleToggleFacet}
            onResetAll={handleResetAll}
            facetCounts={facetCounts}
            categories={categories}
            manufacturers={manufacturers}
            dosageForms={dosageForms}
            activeFilterCount={activeFilterCount}
          />
        </Drawer>

        {/* Branch Store Availability Verification Modal */}
        <StoreCheckModal
          medicine={storeCheckMed}
          branches={branches}
          onClose={() => setStoreCheckMed(null)}
        />
      </div>
    </PageTransition>
  );
}
