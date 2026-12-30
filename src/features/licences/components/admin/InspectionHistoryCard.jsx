import { useState } from 'react';
import toast from 'react-hot-toast';
import { FileText, Plus, ShieldCheck } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../../core/utils/formatters';
import { Button, Modal } from '../../../../shared/ui';

function getResultPillClass(result) {
  const lower = String(result || '').toLowerCase();
  if (lower.includes('pass')) return 'bg-primary-tint text-on-primary-tint';
  if (lower.includes('minor') || lower.includes('note')) return 'bg-amber-tint text-on-amber-tint';
  return 'bg-terracotta-tint text-on-terracotta-tint';
}

export default function InspectionHistoryCard({ licences = [], onLogInspection }) {
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);
  const [form, setForm] = useState({
    licenceId: licences[0]?.licenceId || '',
    date: '2026-12-30',
    inspector: '',
    result: 'Passed',
    reportName: 'Dec_2026_Inspection.pdf',
    nextAuditDate: '2027-06-30'
  });

  const rows = licences
    .flatMap((lic) =>
      (lic.inspections || []).map((insp) => ({
        ...insp,
        licenceTitle: lic.title,
        licenceNumber: lic.number
      }))
    )
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const latestDate = rows[0]?.date ? formatDateDDMMMYYYY(rows[0].date) : '18 Oct 2026';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.inspector.trim()) {
      toast.error('Please enter the Inspector / Authority name.');
      return;
    }
    onLogInspection(form.licenceId || licences[0]?.licenceId, {
      ...form,
      inspector: form.inspector.trim()
    });
    setForm({
      licenceId: licences[0]?.licenceId || '',
      date: '2026-12-30',
      inspector: '',
      result: 'Passed',
      reportName: 'Compliance_Audit_Report.pdf',
      nextAuditDate: '2027-06-30'
    });
    setLogModalOpen(false);
  };

  return (
    <section
      aria-label="Compliance Inspection History"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-border-architectural flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-headline-sm text-ink-charcoal">
            Compliance Inspection History
          </h2>
          <span className="font-label text-label-sm text-muted-slate tabular-nums">
            Last audit: {latestDate} · {rows.length} recorded inspections
          </span>
        </div>

        <Button variant="secondary" size="sm" onClick={() => setLogModalOpen(true)}>
          <Plus size={14} aria-hidden="true" />
          <span>Log Inspection</span>
        </Button>
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Inspection Date
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Inspector / Authority
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Result
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Attached Report
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Next Audit Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal tabular-nums">
            {rows.map((row) => (
              <tr key={row.inspectionId} className="hover:bg-page-canvas/70 transition-colors">
                <td className="py-3 px-4 font-label text-label-md font-semibold whitespace-nowrap">
                  {formatDateDDMMMYYYY(row.date)}
                </td>
                <td className="py-3 px-4">{row.inspector}</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${getResultPillClass(
                      row.result
                    )}`}
                  >
                    {row.result}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => setPreviewReport(row)}
                    className="inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <FileText size={13} aria-hidden="true" />
                    <span>{row.reportName}</span>
                  </button>
                </td>
                <td className="py-3 px-4 text-muted-slate whitespace-nowrap">
                  {row.nextAuditDate === 'Closed'
                    ? 'Closed'
                    : formatDateDDMMMYYYY(row.nextAuditDate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Rows (< md, 320px safe) */}
      <div className="md:hidden divide-y divide-border-architectural">
        {rows.map((row) => (
          <div key={row.inspectionId} className="p-4 flex flex-col gap-2 tabular-nums">
            <div className="flex items-start justify-between gap-2">
              <span className="font-label text-label-md font-semibold text-ink-charcoal">
                {formatDateDDMMMYYYY(row.date)}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold shrink-0 ${getResultPillClass(
                  row.result
                )}`}
              >
                {row.result}
              </span>
            </div>
            <p className="font-body text-body-sm text-ink-charcoal">{row.inspector}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => setPreviewReport(row)}
                className="inline-flex items-center gap-1 font-label font-semibold text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                <FileText size={12} aria-hidden="true" />
                <span>{row.reportName}</span>
              </button>
              <span className="text-muted-slate">
                Next:{' '}
                {row.nextAuditDate === 'Closed'
                  ? 'Closed'
                  : formatDateDDMMMYYYY(row.nextAuditDate)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Log New Inspection Modal */}
      <Modal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title="Log Compliance Inspection"
        description="Record a Drug Control Department, CDSCO, or Pharmacy Council audit entry."
        maxWidth={540}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="insp-date"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Inspection Date
              </label>
              <input
                id="insp-date"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="insp-result"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Audit Result
              </label>
              <select
                id="insp-result"
                value={form.result}
                onChange={(e) => setForm((prev) => ({ ...prev, result: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              >
                <option value="Passed">Passed</option>
                <option value="Minor Note">Minor Note</option>
                <option value="Action Required">Action Required</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="insp-inspector"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Inspector / Authority *
            </label>
            <input
              id="insp-inspector"
              type="text"
              required
              placeholder="e.g. Drugs Inspector S. K. Sharma (South Zone)"
              value={form.inspector}
              onChange={(e) => setForm((prev) => ({ ...prev, inspector: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="insp-report"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Report Filename
              </label>
              <input
                id="insp-report"
                type="text"
                value={form.reportName}
                onChange={(e) => setForm((prev) => ({ ...prev, reportName: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="insp-next"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Next Audit Date
              </label>
              <input
                id="insp-next"
                type="date"
                value={form.nextAuditDate}
                onChange={(e) => setForm((prev) => ({ ...prev, nextAuditDate: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
            <Button variant="secondary" onClick={() => setLogModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Inspection Entry
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inspection Report Preview Modal */}
      <Modal
        open={Boolean(previewReport)}
        onClose={() => setPreviewReport(null)}
        title={previewReport?.reportName || 'Inspection Report'}
        description="Compliance Audit Summary Copy"
        maxWidth={560}
      >
        {previewReport && (
          <div className="bg-page-canvas border border-border-architectural rounded-lg p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 border-b border-border-architectural pb-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-primary shrink-0" aria-hidden="true" />
                <span className="font-display text-headline-sm text-ink-charcoal">
                  Official Inspection Record
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${getResultPillClass(
                  previewReport.result
                )}`}
              >
                {previewReport.result}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div>
                <span className="font-label text-label-sm text-muted-slate block">Audit Date</span>
                <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums">
                  {formatDateDDMMMYYYY(previewReport.date)}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm text-muted-slate block">
                  Next Scheduled Audit
                </span>
                <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums">
                  {previewReport.nextAuditDate === 'Closed'
                    ? 'Closed'
                    : formatDateDDMMMYYYY(previewReport.nextAuditDate)}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-label text-label-sm text-muted-slate block">
                  Inspecting Officer / Authority
                </span>
                <span className="font-body text-body-sm text-ink-charcoal">
                  {previewReport.inspector}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-label text-label-sm text-muted-slate block">
                  Associated Licence
                </span>
                <span className="font-body text-body-sm text-ink-charcoal tabular-nums">
                  {previewReport.licenceTitle} ({previewReport.licenceNumber})
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
