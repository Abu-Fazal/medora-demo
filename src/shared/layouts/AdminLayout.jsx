import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  BadgeCheck,
  Bell,
  BellRing,
  Building2,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pill,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  Tag,
  X
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, ADMIN_SIDEBAR_ITEMS, PUBLIC_ROUTES } from '../../core/config/routes';
import { storageAdapter } from '../../core/storage/storage.adapter';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  authService,
  inventoryService,
  licenceService,
  medicineService,
  patientCareService,
  storeService
} from '../../services';
import { ADMIN_MOTION, MOTION_EASE } from '../animations';
import { Badge, Button, Modal, PageSkeleton } from '../ui';

const ICON_MAP = {
  LayoutDashboard,
  BellRing,
  Store,
  ShieldCheck,
  BadgeCheck,
  Pill,
  Package,
  Tag,
  Inbox
};

function getInitials(name = '') {
  const cleaned = String(name)
    .split(',')[0]
    .replace(/^Dr\.?\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchBoxRef = useRef(null);
  const notifBoxRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const {
    session,
    branches,
    activeBranch,
    stockSummary,
    licenceSummary,
    unreadInquiries,
    refillSummary,
    pendingAppointments,
    medicines,
    batches,
    licences,
    inquiries,
    refills
  } = useServiceData(
    [
      ENTITIES.AUTH_SESSION,
      ENTITIES.BRANCHES,
      ENTITIES.SETTINGS,
      ENTITIES.BATCHES,
      ENTITIES.MEDICINES,
      ENTITIES.LICENCES,
      ENTITIES.INQUIRIES,
      ENTITIES.PATIENT_REFILLS,
      ENTITIES.APPOINTMENTS
    ],
    () => ({
      session: authService.getSession(),
      branches: storeService.listBranches(),
      activeBranch: storeService.getActiveBranch(),
      stockSummary: inventoryService.getSummaryCounts(),
      licenceSummary: licenceService.getSummary(),
      unreadInquiries: storeService.getUnreadInquiryCount(),
      refillSummary: patientCareService.getRefillSummary(),
      pendingAppointments: patientCareService.getPendingAppointmentCount(),
      medicines: medicineService.listAdminMedicines(),
      batches: inventoryService.listBatches(),
      licences: licenceService.list(),
      inquiries: storeService.listInquiries(),
      refills: patientCareService.listRefills()
    })
  );

  useEffect(() => {
    if (!session?.authenticated) {
      navigate(ADMIN_ROUTES.LOGIN, { replace: true });
    }
  }, [session, navigate]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [session?.user?.photoUrl]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifBoxRef.current && !notifBoxRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const alertCount = (stockSummary.expiring30 || 0) + (stockSummary.lowStock || 0);
  const urgentRefillsCount = refillSummary.urgentCount || 0;
  const user = session?.user || {
    name: 'Dr. R. K. Verma',
    title: 'Pharmacy Store Admin'
  };
  const initials = getInitials(user.name);

  // Unified Global Omnibox Search Results (Patients/Refills, SKUs, Batches, Licences, Inquiries)
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const matchedRefills = refills
      .filter(
        (r) =>
          String(r.customerName || '').toLowerCase().includes(q) ||
          String(r.phone || '').toLowerCase().includes(q) ||
          String(r.medicineName || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((r) => ({
        id: r.refillId,
        label: `${r.customerName} · ${r.medicineName}`,
        sub: `${r.urgencyLabel} · Ends ${r.endDate}`,
        to: `${ADMIN_ROUTES.REFILLS}?q=${encodeURIComponent(r.customerName)}`
      }));

    const matchedMeds = medicines
      .filter(
        (m) =>
          String(m.name || '').toLowerCase().includes(q) ||
          String(m.brandName || '').toLowerCase().includes(q) ||
          String(m.genericName || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((m) => ({
        id: m.medicineId,
        label: m.name,
        sub: `${m.genericName} · ${m.dosageForm}`,
        to: `${ADMIN_ROUTES.MEDICINES}?q=${encodeURIComponent(m.name)}`
      }));

    const matchedBatches = batches
      .filter(
        (b) =>
          String(b.batchNo || '').toLowerCase().includes(q) ||
          String(b.rackLocation || '').toLowerCase().includes(q) ||
          String(b.medicineName || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((b) => ({
        id: b.batchId,
        label: `${b.batchNo} · ${b.medicineName}`,
        sub: `Qty ${b.qty} · ${b.rackLocation}`,
        to: `${ADMIN_ROUTES.INVENTORY}?q=${encodeURIComponent(b.batchNo)}`
      }));

    const matchedLicences = licences
      .filter(
        (l) =>
          String(l.number || '').toLowerCase().includes(q) ||
          String(l.title || '').toLowerCase().includes(q) ||
          String(l.formType || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((l) => ({
        id: l.licenceId,
        label: l.title,
        sub: l.number,
        to: `${ADMIN_ROUTES.LICENCES}?q=${encodeURIComponent(l.number)}`
      }));

    const matchedInquiries = inquiries
      .filter(
        (i) =>
          String(i.fullName || '').toLowerCase().includes(q) ||
          String(i.topic || '').toLowerCase().includes(q) ||
          String(i.medicineName || '').toLowerCase().includes(q) ||
          String(i.contact || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((i) => ({
        id: i.inquiryId,
        label: `${i.fullName} · ${i.topic}`,
        sub: i.medicineName || i.contact,
        to: `${ADMIN_ROUTES.INQUIRIES}?q=${encodeURIComponent(i.fullName)}`
      }));

    const total =
      matchedRefills.length +
      matchedMeds.length +
      matchedBatches.length +
      matchedLicences.length +
      matchedInquiries.length;

    return {
      total,
      groups: [
        { key: 'refills', title: 'Patient Refills', icon: BellRing, items: matchedRefills },
        { key: 'meds', title: 'Medicines / SKUs', icon: Pill, items: matchedMeds },
        { key: 'batches', title: 'Stock Batches', icon: Package, items: matchedBatches },
        { key: 'licences', title: 'Drug Licences', icon: ShieldCheck, items: matchedLicences },
        { key: 'inquiries', title: 'Patient Inquiries', icon: Inbox, items: matchedInquiries }
      ].filter((g) => g.items.length > 0)
    };
  }, [globalQuery, refills, medicines, batches, licences, inquiries]);

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) {
      navigate(ADMIN_ROUTES.MEDICINES);
      return;
    }
    const firstMatch = searchResults?.groups?.[0]?.items?.[0];
    setSearchFocused(false);
    if (firstMatch) {
      navigate(firstMatch.to);
      return;
    }
    navigate(`${ADMIN_ROUTES.MEDICINES}?q=${encodeURIComponent(q)}`);
  };

  const handleSelectSearchResult = (targetUrl) => {
    setSearchFocused(false);
    setGlobalQuery('');
    navigate(targetUrl);
  };

  const handleSwitchBranch = (branchId) => {
    storeService.setActiveBranch(branchId);
    const chosen = branches.find((b) => b.branchId === branchId);
    toast.success(`Active branch switched to ${chosen?.shortName || chosen?.name || branchId}`);
  };

  const handleConfirmResetDemo = () => {
    storageAdapter.resetAll();
    authService.loginDemo({ rememberShift: true });
    setResetModalOpen(false);
    toast.success('Demo data reset to clean initial Medora seed state.');
  };

  const handleLogout = () => {
    authService.logout();
    navigate(ADMIN_ROUTES.LOGIN);
  };

  if (!session?.authenticated) {
    return null;
  }

  const hasBellBadge =
    urgentRefillsCount > 0 ||
    pendingAppointments > 0 ||
    alertCount > 0 ||
    licenceSummary.renewingSoon.length > 0 ||
    unreadInquiries > 0;

  return (
    <div className="min-h-screen flex bg-page-canvas text-ink-charcoal medora-admin-shell">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[70] bg-forest-pine/45 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Persistent 248px Left Sidebar (#0B2E26 Deep Forest Pine) */}
      <aside
        className={`w-sidebar shrink-0 bg-forest-pine text-on-forest-pine border-r border-primary/30 flex flex-col justify-between h-screen overflow-y-auto medora-admin-sidebar no-print transition-transform duration-200 ease-out fixed lg:sticky top-0 left-0 z-[80] lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        data-lenis-prevent
      >
        <div>
          <div className="h-topbar px-6 border-b border-primary/30 flex items-center gap-2.5 shrink-0">
            <svg
              width="30"
              height="30"
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-200 hover:rotate-3 shrink-0"
            >
              <rect x="0.5" y="0.5" width="33" height="33" rx="8" fill="#0F766E" stroke="#E6F4F1" />
              <path d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z" fill="#FAF9F6" />
            </svg>
            <div className="flex flex-col">
              <span className="font-display text-headline-sm text-on-forest-pine leading-none">
                Medora
              </span>
              <span className="font-label text-[11px] text-primary-tint mt-1 leading-none">
                Admin Console
              </span>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="py-4 px-2 flex flex-col gap-0.5">
            {ADMIN_SIDEBAR_ITEMS.map((item) => {
              const IconComp = ICON_MAP[item.icon] || LayoutDashboard;
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  end={Boolean(item.end)}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-r font-label text-label-md transition-colors duration-150 active:scale-[0.98] ${
                      isActive
                        ? 'text-on-forest-pine font-semibold'
                        : 'text-primary-tint hover:bg-primary/20 hover:text-on-forest-pine'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="admin-sidebar-active-pill"
                          transition={ADMIN_MOTION.springPill}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-r bg-primary/30 border-l-4 border-l-primary pointer-events-none"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2.5">
                        <IconComp size={16} aria-hidden="true" className="adm-icon shrink-0" />
                        <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                          {item.label}
                        </span>
                      </span>
                      <span className="relative z-10 inline-flex items-center gap-1">
                        {item.showRefillBadge && urgentRefillsCount > 0 && (
                          <Badge variant="terracotta" tabular>
                            {urgentRefillsCount}
                          </Badge>
                        )}
                        {item.showAlertBadge && alertCount > 0 && (
                          <Badge variant="amber" tabular>
                            {alertCount}
                          </Badge>
                        )}
                        {item.showInquiryBadge && unreadInquiries > 0 && (
                          <Badge variant="cerulean" tabular>
                            {unreadInquiries}
                          </Badge>
                        )}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Single Admin Profile + Reset Demo Data */}
        <div className="p-3.5 border-t border-primary/30 flex flex-col gap-2.5">
          <div className="bg-white/10 border border-primary/45 hover:border-primary/70 rounded-lg p-2.5 flex items-center gap-2.5 transition-colors duration-150">
            {user.photoUrl && !avatarFailed ? (
              <img
                src={user.photoUrl}
                alt={user.name}
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded object-cover border border-primary/50 shrink-0"
              />
            ) : (
              <div
                className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center font-display font-bold text-[13px] shrink-0"
                aria-hidden="true"
              >
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="font-label text-label-sm font-semibold text-on-forest-pine truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-primary-tint truncate">
                {user.title || 'Pharmacy Store Admin'}
              </div>
            </div>
            <button
              type="button"
              aria-label="Sign out of Admin Console"
              title="Sign out"
              onClick={handleLogout}
              className="group bg-transparent border-0 text-primary-tint hover:text-on-forest-pine cursor-pointer p-1 shrink-0 transition-transform duration-150 hover:translate-x-0.5"
            >
              <LogOut size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="group adm-press w-full py-1.5 px-3 rounded border border-primary/40 bg-transparent hover:bg-primary/20 hover:border-primary/70 text-primary-tint hover:text-on-forest-pine font-label text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw
              size={13}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-rotate-90"
            />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Right Main Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 64px Sticky Topbar */}
        <header className="h-topbar sticky top-0 z-40 bg-page-canvas border-b border-border-architectural px-4 lg:px-8 flex items-center justify-between gap-3 medora-admin-topbar no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button
              variant="secondary"
              iconOnly
              className="lg:hidden"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </Button>

            {/* Unified Omnibox Search */}
            <div ref={searchBoxRef} className="relative w-full max-w-[400px]">
              <form onSubmit={handleGlobalSearchSubmit} className="relative">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-slate pointer-events-none"
                />
                <input
                  type="search"
                  value={globalQuery}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchFocused(false);
                  }}
                  onChange={(e) => {
                    setGlobalQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search patient, medicine, batch, or licence..."
                  aria-label="Search patient, medicine, batch, or licence"
                  className="w-full h-9 pl-9 pr-3 rounded border border-border-architectural bg-card-surface text-ink-charcoal font-sans text-[13px] placeholder:text-muted-slate focus:outline-none focus:border-primary focus:shadow-focus"
                />
              </form>

              <AnimatePresence>
                {searchFocused && globalQuery.trim().length >= 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.985 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    role="listbox"
                    aria-label="Global admin search results"
                    className="absolute left-0 right-0 top-[calc(100%+6px)] bg-card-surface border border-border-architectural rounded-lg shadow-popover z-[100] max-h-[380px] overflow-y-auto"
                    data-lenis-prevent
                  >
                    {!searchResults || searchResults.total === 0 ? (
                      <div className="px-4 py-4 font-body text-body-sm text-muted-slate">
                        No matching patients, SKUs, batches, licences, or inquiries for &ldquo;{globalQuery}&rdquo;.
                      </div>
                    ) : (
                      <div className="py-1.5 divide-y divide-border-architectural">
                        {searchResults.groups.map((group) => {
                          const GroupIcon = group.icon;
                          return (
                            <div key={group.key} className="py-1.5">
                              <div className="px-3.5 py-1 flex items-center gap-1.5 font-label text-[11px] font-semibold uppercase tracking-wide text-muted-slate">
                                <GroupIcon size={12} className="text-primary" aria-hidden="true" />
                                <span>{group.title}</span>
                              </div>
                              {group.items.map((entry) => (
                                <button
                                  key={entry.id}
                                  type="button"
                                  onClick={() => handleSelectSearchResult(entry.to)}
                                  className="adm-row w-full text-left px-3.5 py-2 bg-transparent border-0 cursor-pointer flex flex-col gap-0.5"
                                >
                                  <span className="font-label text-label-sm font-semibold text-ink-charcoal truncate">
                                    {entry.label}
                                  </span>
                                  <span className="font-body text-[11px] text-muted-slate truncate tabular-nums">
                                    {entry.sub}
                                  </span>
                                </button>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {branches.length > 1 && (
              <div className="adm-press hidden xl:inline-flex items-center gap-1.5 px-2.5 h-9 rounded border border-border-architectural hover:border-primary/50 bg-card-surface">
                <Building2 size={14} className="text-primary shrink-0" aria-hidden="true" />
                <select
                  aria-label="Active pharmacy branch"
                  value={activeBranch?.branchId || ''}
                  onChange={(e) => handleSwitchBranch(e.target.value)}
                  className="bg-transparent border-0 font-label text-label-sm text-ink-charcoal focus:outline-none cursor-pointer max-w-[165px] truncate"
                >
                  {branches.map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.shortName || b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Link
              to={PUBLIC_ROUTES.HOME}
              className="adm-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold hover:opacity-90 hover:shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
              <span className="hidden sm:inline">Public Site Live</span>
            </Link>

            <div ref={notifBoxRef} className="relative">
              <Button
                variant="secondary"
                iconOnly
                className="group"
                aria-label="Open compliance and refill alerts"
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Bell
                  size={16}
                  className="transition-transform duration-200 group-hover:rotate-12"
                />
              </Button>
              {hasBellBadge && (
                <span
                  aria-hidden="true"
                  className="absolute top-[7px] right-[7px] w-2 h-2 rounded-full bg-accent-terracotta animate-pulse pointer-events-none"
                />
              )}

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.985 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    className="absolute right-0 top-[calc(100%+8px)] w-[350px] bg-card-surface border border-border-architectural rounded-md shadow-popover z-[100] overflow-hidden"
                    data-lenis-prevent
                  >
                    <div className="px-4 py-3 border-b border-border-architectural flex items-center justify-between">
                      <span className="font-label text-label-lg text-ink-charcoal">
                        Refill &amp; Desk Alerts
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-0.5 transition-transform duration-150 hover:rotate-90"
                        aria-label="Close notifications"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <div className="p-3 flex flex-col gap-2.5">
                      {urgentRefillsCount > 0 && (
                        <Link
                          to={ADMIN_ROUTES.REFILLS}
                          onClick={() => setNotifOpen(false)}
                          className="adm-press block p-2.5 rounded bg-terracotta-tint text-on-terracotta-tint font-body text-body-sm hover:opacity-90"
                        >
                          <strong className="tabular-nums">{urgentRefillsCount}</strong> patient(s)
                          have medicines ending tomorrow / overdue. Call or WhatsApp now.
                        </Link>
                      )}
                      {pendingAppointments > 0 && (
                        <Link
                          to={`${ADMIN_ROUTES.REFILLS}?tab=appointments`}
                          onClick={() => setNotifOpen(false)}
                          className="adm-press block p-2.5 rounded bg-amber-tint text-on-amber-tint font-body text-body-sm hover:opacity-90"
                        >
                          <strong className="tabular-nums">{pendingAppointments}</strong> patient
                          consultation appointment(s) awaiting confirmation.
                        </Link>
                      )}
                      {unreadInquiries > 0 && (
                        <Link
                          to={ADMIN_ROUTES.INQUIRIES}
                          onClick={() => setNotifOpen(false)}
                          className="adm-press block p-2.5 rounded bg-primary-tint text-on-primary-tint font-body text-body-sm hover:opacity-90"
                        >
                          <strong className="tabular-nums">{unreadInquiries}</strong> unread patient
                          inquir{unreadInquiries === 1 ? 'y' : 'ies'} in Inbox.
                        </Link>
                      )}
                      <Link
                        to={ADMIN_ROUTES.INVENTORY}
                        onClick={() => setNotifOpen(false)}
                        className="adm-press block p-2.5 rounded bg-cerulean-tint text-on-cerulean-tint font-body text-body-sm hover:opacity-90"
                      >
                        <strong className="tabular-nums">{stockSummary.expiring30}</strong> batch(es)
                        expiring in 30d · <strong className="tabular-nums">{stockSummary.lowStock}</strong> low stock.
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button
              as={Link}
              to={`${ADMIN_ROUTES.MEDICINES}?action=add`}
              variant="accent"
              size="sm"
            >
              <Plus size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Add Medicine</span>
            </Button>
          </div>
        </header>

        {/* Main Admin Workspace */}
        <main className="flex-1 p-4 lg:p-8 flex flex-col gap-6" data-lenis-prevent>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: ADMIN_MOTION.pageDuration, ease: MOTION_EASE }}
            className="flex-1 flex flex-col"
          >
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
      </div>

      {/* Reset Demo Data Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset All Demo Data?"
        description="Revert branches, licences, pharmacists, catalog, FEFO batches, pricing, refills, appointments, and inquiries to clean seed data."
        maxWidth={460}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmResetDemo}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Yes, Reset Demo</span>
            </Button>
          </>
        }
      >
        <p className="font-body text-body-sm text-muted-slate leading-relaxed">
          All local edits made during this demo session will be restored to Medora&apos;s default
          showcase dataset. You will stay signed in to the Admin Console.
        </p>
      </Modal>
    </div>
  );
}
