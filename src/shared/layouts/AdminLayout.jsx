import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Pill,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Tag,
  X
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { ADMIN_ROUTES, ADMIN_SIDEBAR_ITEMS, PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, inventoryService, licenceService } from '../../services';
import { Badge, Button, PageSkeleton } from '../ui';

const ICON_MAP = {
  LayoutDashboard,
  Store,
  ShieldCheck,
  BadgeCheck,
  Pill,
  Package,
  Tag,
  QrCode,
  LayoutTemplate,
  Images,
  Search,
  SlidersHorizontal
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  const session = useServiceData([ENTITIES.AUTH_SESSION], () => authService.getSession());
  const stockSummary = useServiceData([ENTITIES.BATCHES, ENTITIES.MEDICINES], () =>
    inventoryService.getSummaryCounts()
  );
  const licenceSummary = useServiceData([ENTITIES.LICENCES], () => licenceService.getSummary());

  useEffect(() => {
    if (!session?.authenticated) {
      navigate(ADMIN_ROUTES.LOGIN, { replace: true });
    }
  }, [session, navigate]);

  const alertCount = (stockSummary.expiring30 || 0) + (stockSummary.lowStock || 0);
  const user = session?.user || { name: 'Dr. R. K. Verma', title: 'Chief Pharmacist' };

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = globalQuery.trim();
    navigate(q ? `${ADMIN_ROUTES.MEDICINES}?q=${encodeURIComponent(q)}` : ADMIN_ROUTES.MEDICINES);
  };

  const handleLogout = () => {
    authService.logout();
    navigate(ADMIN_ROUTES.LOGIN);
  };

  if (!session?.authenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-page-canvas text-ink-charcoal">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[70] bg-forest-pine/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Persistent 248px Left Sidebar (#0B2E26 Deep Forest Pine) */}
      <aside
        className={`w-sidebar shrink-0 bg-forest-pine text-on-forest-pine border-r border-primary/30 flex flex-col justify-between h-screen overflow-y-auto medora-admin-sidebar no-print transition-transform duration-200 ease-out fixed lg:sticky top-0 left-0 z-[80] lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        data-lenis-prevent
      >
        <div>
          <div className="h-topbar px-6 border-b border-primary/30 flex items-center gap-2.5 shrink-0">
            <svg width="30" height="30" viewBox="0 0 34 34" fill="none" aria-hidden="true">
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
                    `flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-r border-l-4 font-label text-label-md transition-colors duration-state-change ${
                      isActive
                        ? 'bg-primary/30 border-l-primary text-on-forest-pine font-semibold'
                        : 'border-l-transparent text-primary-tint hover:bg-primary/20 hover:text-on-forest-pine'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2.5">
                    <IconComp size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.showAlertBadge && alertCount > 0 && (
                    <Badge variant="terracotta" tabular>
                      {alertCount}
                    </Badge>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-primary/30">
          <div className="bg-white/10 border border-primary/45 rounded p-2.5 flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center font-display font-bold text-[13px] shrink-0"
              aria-hidden="true"
            >
              RV
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-label text-label-sm text-on-forest-pine truncate">{user.name}</div>
              <div className="text-[11px] text-primary-tint truncate">
                {user.title || 'Chief Pharmacist'}
              </div>
            </div>
            <button
              type="button"
              aria-label="Sign out of Admin Console"
              onClick={handleLogout}
              className="bg-transparent border-0 text-primary-tint hover:text-on-forest-pine cursor-pointer p-1"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 64px Sticky Topbar */}
        <header className="h-topbar sticky top-0 z-40 bg-page-canvas border-b border-border-architectural px-4 lg:px-8 flex items-center justify-between gap-4 medora-admin-topbar no-print">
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

            <form onSubmit={handleGlobalSearch} className="relative w-full max-w-[380px]">
              <Search
                size={15}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-slate pointer-events-none"
              />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search SKU, batch, or licence..."
                aria-label="Search SKU, batch, or licence"
                className="w-full h-9 pl-9 pr-3 rounded border border-border-architectural bg-card-surface text-ink-charcoal font-sans text-[13px] placeholder:text-muted-slate focus:outline-none focus:border-primary focus:shadow-focus"
              />
            </form>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={PUBLIC_ROUTES.HOME}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Public Site Live</span>
            </Link>

            <div className="relative">
              <Button
                variant="secondary"
                iconOnly
                aria-label="Open compliance notifications"
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Bell size={16} />
              </Button>
              {(alertCount > 0 || licenceSummary.renewingSoon.length > 0) && (
                <span
                  aria-hidden="true"
                  className="absolute top-[7px] right-[7px] w-2 h-2 rounded-full bg-accent-terracotta"
                />
              )}

              {notifOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+8px)] w-[340px] bg-card-surface border border-border-architectural rounded-md shadow-popover z-[100] overflow-hidden"
                  data-lenis-prevent
                >
                  <div className="px-4 py-3 border-b border-border-architectural flex items-center justify-between">
                    <span className="font-label text-label-lg text-ink-charcoal">
                      Compliance Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-0.5"
                      aria-label="Close notifications"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <div className="p-3 flex flex-col gap-2.5">
                    <Link
                      to={ADMIN_ROUTES.INVENTORY}
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded bg-terracotta-tint text-on-terracotta-tint font-body text-body-sm hover:opacity-90"
                    >
                      <strong className="tabular-nums">{stockSummary.expiring30}</strong> batch(es)
                      expiring within 30 days.
                    </Link>
                    <Link
                      to={ADMIN_ROUTES.INVENTORY}
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded bg-amber-tint text-on-amber-tint font-body text-body-sm hover:opacity-90"
                    >
                      <strong className="tabular-nums">{stockSummary.lowStock}</strong> batch(es)
                      at or below reorder threshold.
                    </Link>
                    {licenceSummary.renewingSoon.length > 0 && (
                      <Link
                        to={ADMIN_ROUTES.LICENCES}
                        onClick={() => setNotifOpen(false)}
                        className="block p-2.5 rounded bg-cerulean-tint text-on-cerulean-tint font-body text-body-sm hover:opacity-90"
                      >
                        <strong>{licenceSummary.renewingSoon[0].title}</strong> renewal due soon.
                      </Link>
                    )}
                  </div>
                </div>
              )}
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
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
