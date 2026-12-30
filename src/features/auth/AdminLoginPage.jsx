import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Snowflake, RefreshCw } from 'lucide-react';
import { ADMIN_ROUTES, PUBLIC_ROUTES } from '../../core/config/routes';
import { authService, licenceService, medicineService } from '../../services';
import { PageTransition } from '../../shared/animations';
import { Badge, Button, Card, Input } from '../../shared/ui';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('verma.rx@medorapharmacy.in');
  const [password, setPassword] = useState('Medora@GK2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const skuCount = medicineService.listAdminMedicines().length;
  const licenceSummary = licenceService.getSummary();

  const handleDemoBypass = () => {
    authService.loginDemo();
    toast.success('Signed in to Medora Demo Admin Console');
    navigate(ADMIN_ROUTES.DASHBOARD, { replace: true });
  };

  const handleCredentialLogin = (e) => {
    e.preventDefault();
    setError('');
    const res = authService.loginWithCredentials({ email, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success('Signed in to Medora Admin Console');
    navigate(ADMIN_ROUTES.DASHBOARD, { replace: true });
  };

  return (
    <PageTransition>
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))'
        }}
      >
        {/* Left Forest Pine Brand Panel */}
        <section
          style={{
            backgroundColor: 'var(--color-forest-pine)',
            color: 'var(--color-on-forest-pine)',
            padding: '48px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 32,
            borderRight: '1px solid rgba(15, 118, 110, 0.35)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg width="36" height="36" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                <rect x="0.5" y="0.5" width="33" height="33" rx="8" fill="#0F766E" stroke="#E6F4F1" />
                <path d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z" fill="#FAF9F6" />
              </svg>
              <div>
                <div className="headline-md" style={{ color: 'var(--color-on-forest-pine)', lineHeight: 1 }}>
                  Medora
                </div>
                <div className="label-sm" style={{ color: 'var(--color-primary-tint)', marginTop: 4 }}>
                  Admin Console
                </div>
              </div>
            </div>
            <Badge variant="primary" tabular>
              v2.4 Demo
            </Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 460 }}>
            <div>
              <Badge variant="primary" dot style={{ marginBottom: 14 }}>
                GK-II Storefront &amp; Inventory Desk
              </Badge>
              <h1 className="headline-lg" style={{ color: 'var(--color-on-forest-pine)' }}>
                Manage stock, compliance, and your storefront from one desk.
              </h1>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                {
                  icon: ShieldCheck,
                  label: 'Live Form 20/21 Licence Vault',
                  value: `${licenceSummary.validCount}/${licenceSummary.total} Valid`
                },
                {
                  icon: Snowflake,
                  label: 'Batch & Cold-Chain Expiry Alerts',
                  value: '2C to 8C OK'
                },
                {
                  icon: RefreshCw,
                  label: 'Instant Public Catalog Sync',
                  value: `${skuCount} Seeded SKUs`
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(15, 118, 110, 0.45)',
                      borderRadius: 8,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }} className="label-md">
                      <Icon size={16} color="#E6F4F1" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    <span className="label-sm tabular-nums" style={{ color: 'var(--color-primary-tint)' }}>
                      {item.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="label-sm tabular-nums"
            style={{
              borderTop: '1px solid rgba(15, 118, 110, 0.35)',
              paddingTop: 16,
              color: 'var(--color-primary-tint)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8
            }}
          >
            <span>Authorized Pharmacy Staff Console</span>
            <span>DL-ND/20/2026/048192</span>
          </div>
        </section>

        {/* Right Warm Porcelain Auth Panel */}
        <main
          style={{
            backgroundColor: 'var(--color-page-canvas)',
            padding: '48px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24
          }}
        >
          <Card style={{ width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ borderBottom: '1px solid var(--color-border-architectural)', paddingBottom: 16 }}>
              <h2 className="headline-md">Sign in to Admin</h2>
              <p className="body-sm" style={{ color: 'var(--color-muted-slate)', marginTop: 4 }}>
                Instant 1-click demo access or use pre-filled staff credentials
              </p>
            </div>

            {/* Zero-Friction 1-Click Demo Bypass */}
            <Button variant="accent" size="lg" onClick={handleDemoBypass} style={{ width: '100%' }}>
              <span>Enter Demo Dashboard (1-Click)</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>

            <div
              className="label-sm"
              style={{
                textAlign: 'center',
                color: 'var(--color-muted-slate)',
                borderTop: '1px solid var(--color-border-architectural)',
                paddingTop: 16
              }}
            >
              Or sign in with pre-filled staff credentials
            </div>

            <form onSubmit={handleCredentialLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                id="staff-email"
                label="Staff Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="ui-field">
                <label htmlFor="staff-password" className="ui-label">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="ui-input"
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 0,
                      color: 'var(--color-muted-slate)',
                      cursor: 'pointer',
                      padding: 6
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="label-sm"
                  style={{
                    backgroundColor: 'var(--color-terracotta-tint)',
                    color: 'var(--color-on-terracotta-tint)',
                    padding: '8px 12px',
                    borderRadius: 8
                  }}
                >
                  {error}
                </div>
              )}

              <Button type="submit" variant="primary" size="md" style={{ width: '100%' }}>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </form>
          </Card>

          <Link
            to={PUBLIC_ROUTES.HOME}
            className="label-md"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--color-muted-slate)'
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Return to Public Website</span>
          </Link>
        </main>
      </div>
    </PageTransition>
  );
}
