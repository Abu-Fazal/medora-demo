import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon = <Inbox size={22} />,
  title = 'Nothing to display',
  description = '',
  action = null
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 px-6 py-12 bg-card-surface border border-border-architectural rounded-lg">
      <div
        className="w-12 h-12 rounded-md bg-stone-surface text-primary inline-flex items-center justify-center"
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="font-display text-headline-sm text-ink-charcoal">{title}</h3>
      {description && (
        <p className="font-body text-body-sm text-muted-slate max-w-[420px]">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
