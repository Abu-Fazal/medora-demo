import { useState } from 'react';
import { ENTITIES } from '../../core/config/constants';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  auditService,
  authService,
  inventoryService,
  licenceService,
  medicineService,
  patientCareService,
  pharmacistService,
  storeService
} from '../../services';
import { AdminStaggerGrid, AdminStaggerItem, PageTransition } from '../../shared/animations';
import DashboardHeaderBar from './components/DashboardHeaderBar';
import DashboardKpiGrid from './components/DashboardKpiGrid';
import InventoryComboChartCard from './components/InventoryComboChartCard';
import ActionRadarCard from './components/ActionRadarCard';
import RecentStockChangesTable from './components/RecentStockChangesTable';
import QuickShortcutsCard from './components/QuickShortcutsCard';
import LastUpdateChecklistCard from './components/LastUpdateChecklistCard';
import RefillRemindersWidgetCard from './components/RefillRemindersWidgetCard';

export default function AdminDashboardPage() {
  const [timeframe, setTimeframe] = useState('today');

  const data = useServiceData(
    [
      ENTITIES.AUTH_SESSION,
      ENTITIES.BRANCHES,
      ENTITIES.SETTINGS,
      ENTITIES.MEDICINES,
      ENTITIES.BATCHES,
      ENTITIES.LICENCES,
      ENTITIES.PHARMACISTS,
      ENTITIES.AUDIT_LOGS,
      ENTITIES.INQUIRIES,
      ENTITIES.PATIENT_REFILLS,
      ENTITIES.APPOINTMENTS
    ],
    () => ({
      session: authService.getSession(),
      branch: storeService.getActiveBranch(),
      settings: storeService.getSettings(),
      medicines: medicineService.listAdminMedicines(),
      batches: inventoryService.listBatches(),
      stockSummary: inventoryService.getSummaryCounts(),
      licences: licenceService.list(),
      licenceSummary: licenceService.getSummary(),
      pharmacists: pharmacistService.list(),
      auditLogs: auditService.list(30),
      inquiries: storeService.listInquiries(),
      refills: patientCareService.listRefills(),
      pendingAppointments: patientCareService.getPendingAppointmentCount()
    })
  );

  return (
    <PageTransition>
      <AdminStaggerGrid stagger={0.05} className="w-full max-w-[1600px] mx-auto flex flex-col gap-6">
        {/* 1. Store Identity + Weekly Compliance Banner + Greeting Row */}
        <AdminStaggerItem>
          <DashboardHeaderBar
            branch={data.branch}
            settings={data.settings}
            user={data.session?.user}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
          />
        </AdminStaggerItem>

        {/* 2. 4 KPI Summary Cards (AnimatedCounter) */}
        <AdminStaggerItem>
          <DashboardKpiGrid
            skuCount={data.medicines.length}
            batchCount={data.batches.length}
            stockSummary={data.stockSummary}
            licenceSummary={data.licenceSummary}
            licences={data.licences}
            timeframe={timeframe}
          />
        </AdminStaggerItem>

        {/* 2.5 Daily Customer Medicine Refill Reminders Report */}
        <AdminStaggerItem>
          <RefillRemindersWidgetCard
            refills={data.refills}
            pendingAppointments={data.pendingAppointments}
          />
        </AdminStaggerItem>

        {/* 3. Middle Split: Recharts 14-Day Combo Chart (8 cols) + Action Radar FEFO Alerts (4 cols) */}
        <AdminStaggerItem as="section" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-8 min-w-0 flex flex-col">
            <InventoryComboChartCard
              timeframe={timeframe}
              auditLogs={data.auditLogs}
              inquiries={data.inquiries}
              batches={data.batches}
            />
          </div>
          <div className="xl:col-span-4 min-w-0 flex flex-col">
            <ActionRadarCard
              batches={data.batches}
              branch={data.branch}
              licences={data.licences}
            />
          </div>
        </AdminStaggerItem>

        {/* 4. Bottom Split: Recent Stock Changes Table (7 cols) + Quick Shortcuts Grid (5 cols) */}
        <AdminStaggerItem as="section" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-7 min-w-0 flex flex-col">
            <RecentStockChangesTable batches={data.batches} />
          </div>
          <div className="xl:col-span-5 min-w-0 flex flex-col">
            <QuickShortcutsCard
              branch={data.branch}
              activePharmacistCount={data.pharmacists.length}
            />
          </div>
        </AdminStaggerItem>

        {/* 5. Full-Width Last-Update Tracking Checklist */}
        <AdminStaggerItem>
          <LastUpdateChecklistCard auditLogs={data.auditLogs} />
        </AdminStaggerItem>
      </AdminStaggerGrid>
    </PageTransition>
  );
}
