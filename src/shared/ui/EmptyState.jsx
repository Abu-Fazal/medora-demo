import { Inbox } from 'lucide-react';
import './ui.css';

export default function EmptyState({
  icon = <Inbox size={22} />,
  title = 'Nothing to display',
  description = '',
  action = null
}) {
  return (
    <div className="ui-empty">
      <div className="ui-empty-icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="headline-sm">{title}</h3>
      {description && (
        <p className="body-sm" style={{ color: 'var(--color-muted-slate)', maxWidth: 420 }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
