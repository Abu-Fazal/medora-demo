import { useRef, useState } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { FileSpreadsheet, FileText, Upload } from 'lucide-react';
import { Button, Modal } from '../../../shared/ui';

export default function ManufacturerPriceListModal({
  open,
  pricingItems = [],
  onClose,
  onAttachRateSheet,
  onImportPriceCsv
}) {
  const fileRef = useRef(null);
  const manufacturers = [...new Set(pricingItems.map((p) => p.manufacturer).filter(Boolean))].sort();
  const [selectedManufacturer, setSelectedManufacturer] = useState(
    () => manufacturers[0] || 'GlaxoSmithKline'
  );
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [parsedUpdates, setParsedUpdates] = useState([]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const isPdf = /\.pdf$/i.test(file.name) || file.type === 'application/pdf';
    const isCsv = /\.csv$/i.test(file.name) || file.type === 'text/csv';

    if (!isPdf && !isCsv) {
      toast.error('Please select a PDF or CSV manufacturer price list.');
      return;
    }

    setUploadedFileName(file.name);

    if (isCsv) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h.trim(),
        complete: (results) => {
          const idMap = new Map(pricingItems.map((p) => [p.medicineId, p]));
          const matches = (results.data || [])
            .filter((row) => idMap.has(String(row.medicineId || '').trim()))
            .map((row) => {
              const medId = String(row.medicineId).trim();
              const prev = idMap.get(medId);
              return {
                medicineId: medId,
                medicineName: prev.medicineName,
                mrp: Number(row.mrp) || prev.mrp,
                consumerSellingPrice: Number(row.consumerSellingPrice) || prev.consumerSellingPrice,
                ptr: Number(row.ptr) || prev.ptr,
                ptc: Number(row.ptc) || prev.ptc
              };
            });
          setParsedUpdates(matches);
        }
      });
    } else {
      setParsedUpdates([]);
    }
  };

  const handleConfirm = () => {
    if (!uploadedFileName) {
      toast.error('Select a PDF or CSV price list first.');
      return;
    }

    if (parsedUpdates.length > 0) {
      onImportPriceCsv(parsedUpdates, `/docs/${uploadedFileName}`);
    } else {
      onAttachRateSheet(selectedManufacturer, `/docs/${uploadedFileName}`);
    }

    setUploadedFileName('');
    setParsedUpdates([]);
    onClose();
  };

  const handleClose = () => {
    setUploadedFileName('');
    setParsedUpdates([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Upload Manufacturer Price List (PDF / CSV)"
      description="Attach distributor PDF rate sheets or import CSV price revisions with automatic audit diffs."
      maxWidth={560}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="accent" disabled={!uploadedFileName} onClick={handleConfirm}>
            <Upload size={14} aria-hidden="true" />
            <span>
              {parsedUpdates.length > 0
                ? `Apply ${parsedUpdates.length} CSV Updates`
                : 'Attach Rate Sheet'}
            </span>
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="mfr-select"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Manufacturer / Stockist
          </label>
          <select
            id="mfr-select"
            value={selectedManufacturer}
            onChange={(e) => setSelectedManufacturer(e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            {manufacturers.map((mfr) => (
              <option key={mfr} value={mfr}>
                {mfr}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-stone-surface border border-dashed border-primary/50 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
              {uploadedFileName.endsWith('.csv') ? (
                <FileSpreadsheet size={18} className="text-primary" aria-hidden="true" />
              ) : (
                <FileText size={18} className="text-primary" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
                {uploadedFileName || 'Drop or select PDF / CSV rate sheet'}
              </span>
              <span className="font-body text-[12px] text-muted-slate block mt-0.5">
                PDF links as verification proof · CSV supports{' '}
                <code>medicineId,mrp,consumerSellingPrice,ptr,ptc</code>
              </span>
            </div>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.csv,application/pdf,text/csv"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button variant="primary" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} aria-hidden="true" />
            <span>Select File</span>
          </Button>
        </div>

        {parsedUpdates.length > 0 && (
          <div className="bg-primary-tint border border-primary/25 rounded-lg p-3 font-body text-body-sm text-on-primary-tint tabular-nums">
            Matched <strong className="font-semibold">{parsedUpdates.length}</strong> SKU(s) from
            CSV ready for immutable price revision.
          </div>
        )}
      </div>
    </Modal>
  );
}
