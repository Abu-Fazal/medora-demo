import toast from 'react-hot-toast';
import { RotateCcw } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { formatBytes } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { auditService, backupService } from '../../services';
import { PageTransition } from '../../shared/animations';
import { Badge, Button, Card } from '../../shared/ui';

export default function AdminSettingsPage() {
  const logs = useServiceData([ENTITIES.AUDIT_LOGS], () => auditService.list(20));
  const stats = backupService.getStorageStats();

  const handleResetDemo = () => {
    backupService.resetDemoData();
    toast.success('Demo data reset to clean initial seed state.');
  };

  return (
    <PageTransition>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Badge variant="primary" dot>
              Settings, RBAC, Activity Logs &amp; Backup
            </Badge>
            <Badge variant="stone" tabular>
              LocalStorage Used: {formatBytes(stats.usedBytes)}
            </Badge>
          </div>
          <h1 className="headline-lg">Website &amp; System Settings</h1>
          <p className="body-md" style={{ color: 'var(--color-muted-slate)', maxWidth: 640 }}>
            Theme tokens, staff roles, password security, activity logs ({logs.length} recent entries),
            and full demo data backup/reset controls.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button variant="danger" onClick={handleResetDemo}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset to Seed Data</span>
            </Button>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
