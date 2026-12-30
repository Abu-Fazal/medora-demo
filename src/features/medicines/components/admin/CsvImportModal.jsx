import { useRef, useState } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { AlertTriangle, CircleCheck, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { validateMedicineCsvRows } from '../../../../core/utils/validators';
import { Button, Modal } from '../../../../shared/ui';

const SAMPLE_CSV = `name,brandName,genericName,manufacturer,strength,dosageForm,packSize,schedule,storageType,categorySlug,mrp,consumerSellingPrice,qty,batchNo,expiryDate
Montair LC Tablet,Montair,Montelukast + Levocetirizine,Cipla,10mg/5mg,Tablet,Strip of 10,H,ROOM,respiratory-care,215,198,42,MN-2604A,2027-11-30
Glycomet-GP 2 Tablet,Glycomet,Glimepiride + Metformin,USV Ltd,2mg/500mg,Tablet,Strip of 15,H,ROOM,diabetes-care,168,154,36,GL-8812C,2028-01-31
Becosules Z Capsule,Becosules,Vitamin B-Complex + Zinc,Pfizer,Standard,Capsule,Strip of 20,OTC,ROOM,vitamins-supplements,56,52,90,BC-5519F,2027-09-30`;

export default function CsvImportModal({ open, onClose, onCommitImport }) {
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState('');
  const [report, setReport] = useState(null);

  const runParseText = (csvText, label) => {
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim()
    });
    const validation = validateMedicineCsvRows(parsed.data || []);
    setFileName(label);
    setReport(validation);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.csv$/i.test(file.name) && file.type !== 'text/csv') {
      toast.error('Please upload a .csv file (export Excel sheets as CSV).');
      return;
    }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const validation = validateMedicineCsvRows(results.data || []);
        setFileName(file.name);
        setReport(validation);
      },
      error: () => {
        toast.error('Failed to parse CSV file. Check commas and headers.');
      }
    });
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medora_medicines_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded medora_medicines_template.csv');
  };

  const handleLoadDemoSample = () => {
    runParseText(SAMPLE_CSV, 'medora_sample_3_skus.csv');
    toast.success('Loaded 3 sample pharmacy rows for dry-run validation');
  };

  const handleCommit = () => {
    if (!report || report.validCount === 0) return;
    onCommitImport(report.validRows);
    setReport(null);
    setFileName('');
    onClose();
  };

  const handleCloseModal = () => {
    setReport(null);
    setFileName('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleCloseModal}
      title="CSV / Excel Bulk Medicine Import"
      description="Powered by PapaParse with row-level dry-run validation before writing to localStorage."
      maxWidth={720}
      footer={
        <>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button
            variant="accent"
            disabled={!report || report.validCount === 0}
            onClick={handleCommit}
          >
            <Upload size={15} aria-hidden="true" />
            <span>
              Import {report ? report.validCount : 0} Valid Medicine
              {report?.validCount === 1 ? '' : 's'}
            </span>
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Dropzone & Sample Controls */}
        <div className="bg-stone-surface border border-dashed border-primary/50 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
              <FileSpreadsheet size={18} className="text-primary" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                {fileName || 'Upload supplier or pharmacy catalog CSV'}
              </span>
              <span className="font-body text-body-sm text-muted-slate block mt-0.5">
                Required columns: <code className="text-ink-charcoal">name</code>,{' '}
                <code className="text-ink-charcoal">genericName</code>,{' '}
                <code className="text-ink-charcoal">strength</code>,{' '}
                <code className="text-ink-charcoal">mrp</code>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button variant="primary" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} aria-hidden="true" />
              <span>Choose CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleLoadDemoSample}>
              Load Demo Sample
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownloadSample}>
              <Download size={14} aria-hidden="true" />
              <span>Template</span>
            </Button>
          </div>
        </div>

        {/* Dry-Run Validation Report */}
        {report && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div className="bg-stone-surface border border-border-architectural rounded-lg p-3">
                <span className="font-label text-[11px] text-muted-slate block">Total Rows</span>
                <span className="font-display text-headline-sm text-ink-charcoal">
                  {report.total}
                </span>
              </div>
              <div className="bg-primary-tint border border-primary/25 rounded-lg p-3">
                <span className="font-label text-[11px] text-on-primary-tint block">
                  Valid Ready
                </span>
                <span className="font-display text-headline-sm text-primary inline-flex items-center gap-1.5">
                  <CircleCheck size={16} aria-hidden="true" />
                  <span>{report.validCount}</span>
                </span>
              </div>
              <div className="bg-terracotta-tint border border-accent-terracotta/30 rounded-lg p-3">
                <span className="font-label text-[11px] text-on-terracotta-tint block">
                  Rows with Errors
                </span>
                <span className="font-display text-headline-sm text-accent-terracotta-strong inline-flex items-center gap-1.5">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>{report.errorCount}</span>
                </span>
              </div>
            </div>

            {report.validRows.length > 0 && (
              <div className="border border-border-architectural rounded-lg overflow-hidden">
                <div className="overflow-x-auto max-h-[220px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-stone-surface border-b border-border-architectural font-label text-[11px] text-muted-slate sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Medicine</th>
                        <th className="py-2 px-3">Salt &amp; Strength</th>
                        <th className="py-2 px-3">Rx</th>
                        <th className="py-2 px-3 text-right">MRP</th>
                        <th className="py-2 px-3 text-right">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-architectural font-body text-[12px] text-ink-charcoal tabular-nums">
                      {report.validRows.map((row) => (
                        <tr key={`${row.rowNum}-${row.name}`}>
                          <td className="py-2 px-3 font-label font-semibold">{row.name}</td>
                          <td className="py-2 px-3 text-muted-slate">
                            {row.genericName} · {row.strength}
                          </td>
                          <td className="py-2 px-3">{row.schedule}</td>
                          <td className="py-2 px-3 text-right">₹{row.mrp}</td>
                          <td className="py-2 px-3 text-right">{row.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {report.errorRows.length > 0 && (
              <div className="bg-terracotta-tint border border-accent-terracotta/35 rounded-lg p-3 flex flex-col gap-1.5">
                <span className="font-label text-label-sm font-semibold text-on-terracotta-tint">
                  Skipped Error Rows
                </span>
                {report.errorRows.map((err) => (
                  <div key={err.rowNum} className="font-body text-[12px] text-on-terracotta-tint">
                    Row #{err.rowNum}: {err.errors.join(', ')}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
