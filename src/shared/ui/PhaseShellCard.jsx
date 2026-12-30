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
      <section className={container ? 'max-w-medora mx-auto px-4 md:px-6 lg:px-page-x py-12 lg:py-16' : ''}>
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="primary" dot>
              {eyebrow}
            </Badge>
            <Badge variant="stone">Tailwind + Services Ready</Badge>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg text-ink-charcoal">
              {title}
            </h1>
            <p className="font-body text-body-md text-muted-slate max-w-[680px]">{description}</p>
          </div>

          {metrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="bg-stone-surface border border-border-architectural rounded-md p-4"
                >
                  <div className="font-label text-label-sm text-muted-slate">{m.label}</div>
                  <div className="font-display text-kpi-lg text-ink-charcoal tabular-nums mt-1">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {actions.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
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
