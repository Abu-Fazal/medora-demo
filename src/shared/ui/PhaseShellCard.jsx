import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageTransition } from '../animations';
import { Badge, Button, Card } from './index';

export default function PhaseShellCard({
  eyebrow,
  title,
  description,
  metrics = [],
  actions = [],
  container = true
}) {
  return (
    <PageTransition>
      <section className={container ? 'medora-container medora-section' : ''}>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Badge variant="primary" dot>
              {eyebrow}
            </Badge>
            <Badge variant="stone">Phase 1 Foundation Ready</Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h1 className="headline-lg">{title}</h1>
            <p className="body-md" style={{ color: 'var(--color-muted-slate)', maxWidth: 680 }}>
              {description}
            </p>
          </div>

          {metrics.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16
              }}
            >
              {metrics.map((m) => (
                <div
                  key={m.label}
                  style={{
                    backgroundColor: 'var(--color-stone-surface)',
                    border: '1px solid var(--color-border-architectural)',
                    borderRadius: 10,
                    padding: 16
                  }}
                >
                  <div className="label-sm" style={{ color: 'var(--color-muted-slate)' }}>
                    {m.label}
                  </div>
                  <div className="kpi-lg" style={{ marginTop: 4 }}>
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {actions.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 8 }}>
              {actions.map((act) => (
                <Button key={act.to} as={Link} to={act.to} variant={act.variant || 'secondary'}>
                  <span>{act.label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              ))}
            </div>
          )}
        </Card>
      </section>
    </PageTransition>
  );
}
