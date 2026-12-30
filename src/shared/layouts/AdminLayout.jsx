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
import './layouts.css';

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

  // Protect admin shell: redirect cleanly to 1-click Demo Login if not signed in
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
    <div className="admin-shell">
      <div
        className={`admin-sidebar-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Persistent 248px Left Sidebar (#0B2E26 Deep Forest Pine) */}
      <aside
        className={`admin-sidebar medora-admin-sidebar no-print${sidebarOpen ? ' open' : ''}`}
        data-lenis-prevent
      >
        <div>
          <div className="admin-sidebar-brand">
            <svg width="30" height="30" viewBox="0 0 34 34" fill="none" aria-hidden="true">
              <rect x="0.5" y="0.5" width="33" height="33" rx="8" fill="#0F766E" stroke="#E6F4F1" />
              <path d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z" fill="#FAF9F6" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                className="headline-sm"
                style={{ color: 'var(--color-on-forest-pine)', lineHeight: 1 }}
              >
                Medora
              </span>
              <span
                className="label-sm"
                style={{ color: 'var(--color-primary-tint)', marginTop: 3, lineHeight: 1 }}
              >
                Admin Console
              </span>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="admin-sidebar-nav">
            {ADMIN_SIDEBAR_ITEMS.map((item) => {
              const IconComp = ICON_MAP[item.icon] || LayoutDashboard;
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  end={Boolean(item.end)}
                  className={({ isActive }) => `admin-nav-item${isActive ? ' active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="admin-nav-item-left">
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

        <div className="admin-sidebar-footer">
          <div className="admin-staff-card">
            <div className="admin-staff-avatar" aria-hidden="true">
              RV
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                className="label-sm"
                style={{
                  color: 'var(--color-on-forest-pine)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user.name}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--color-primary-tint)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user.title || 'Chief Pharmacist'}
              </div>
            </div>
            <button
              type="button"
              aria-label="Sign out of Admin Console"
              onClick={handleLogout}
              style={{
                background: 'transparent',
                border: 0,
                color: 'var(--color-primary-tint)',
                cursor: 'pointer',
                padding: 4
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Shell */}
      <div className="admin-main-col">
        {/* 64px Sticky Topbar */}
        <header className="admin-topbar medora-admin-topbar no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <Button
              variant="secondary"
              iconOnly
              className="admin-mobile-toggle"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </Button>

            <form onSubmit={handleGlobalSearch} className="admin-topbar-search">
              <Search
                size={15}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-muted-slate)',
                  pointerEvents: 'none'
                }}
              />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search SKU, batch, or licence..."
                aria-label="Search SKU, batch, or licence"
                className="ui-input has-icon"
                style={{ minHeight: 36, fontSize: 13 }}
              />
            </form>
          </div>

          <div className="admin-topbar-actions">
            <Link
              to={PUBLIC_ROUTES.HOME}
              className="ui-badge ui-badge-primary"
              style={{ padding: '6px 12px', fontWeight: 600 }}
            >
              <span className="ui-badge-dot" aria-hidden="true" />
              <span>Public Site Live</span>
            </Link>

            <div style={{ position: 'relative' }}>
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
                  style={{
                    position: 'absolute',
                    top: 7,
                    right: 7,
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: 'var(--color-accent-terracotta)'
                  }}
                />
              )}

              {notifOpen && (
                <div className="admin-notif-popover" data-lenis-prevent>
                  <div
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--color-border-architectural)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span className="label-lg">Compliance Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      style={{ background: 'transparent', border: 0, cursor: 'pointer' }}
                      aria-label="Close notifications"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link
                      to={ADMIN_ROUTES.INVENTORY}
                      onClick={() => setNotifOpen(false)}
                      className="body-sm"
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        backgroundColor: 'var(--color-terracotta-tint)',
                        display: 'block'
                      }}
                    >
                      <strong className="tabular-nums">{stockSummary.expiring30}</strong> batch(es)
                      expiring within 30 days.
                    </Link>
                    <Link
                      to={ADMIN_ROUTES.INVENTORY}
                      onClick={() => setNotifOpen(false)}
                      className="body-sm"
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        backgroundColor: 'var(--color-amber-tint)',
                        display: 'block'
                      }}
                    >
                      <strong className="tabular-nums">{stockSummary.lowStock}</strong> batch(es)
                      at or below reorder threshold.
                    </Link>
                    {licenceSummary.renewingSoon.length > 0 && (
                      <Link
                        to={ADMIN_ROUTES.LICENCES}
                        onClick={() => setNotifOpen(false)}
                        className="body-sm"
                        style={{
                          padding: 10,
                          borderRadius: 8,
                          backgroundColor: 'var(--color-cerulean-tint)',
                          display: 'block'
                        }}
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
              <span>Add Medicine</span>
            </Button>
          </div>
        </header>

        {/* Main Admin Workspace */}
        <main className="admin-workspace" data-lenis-prevent>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
