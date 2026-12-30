import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, Upload } from 'lucide-react';
import { Button, Modal, Toggle } from '../../../../shared/ui';
import { processUploadedLicenceFile } from './LicenceUploadDropzone';

const FORM_PRESETS = [
  { value: '20', label: 'Form 20 (Retail Drug Licence)' },
  { value: '21', label: 'Form 21 (Schedule C & C1 Biological)' },
  { value: '20B/21B', label: 'Form 20B / 21B (Wholesale Licence)' },
  { value: 'GST', label: 'GSTIN / FSSAI / Shop Act' },
  { value: 'OTHER', label: 'Other Statutory Certificate' }
];

function buildInitialState(editingLicence, activeBranch) {
  const defaultAddress = activeBranch
    ? `${activeBranch.address}, ${activeBranch.cityStatePin}`
    : 'M-14, Ground Floor, Greater Kailash Part II, New Delhi 110048';

  if (editingLicence) {
    return {
      formType: editingLicence.formType || '20',
      title: editingLicence.title || '',
      number: editingLicence.number || '',
      secondaryNumber: editingLicence.secondaryNumber || '',
      holderName: editingLicence.holderName || activeBranch?.ownerName || 'Dr. R. K. Verma (Medora Apothecary)',
      licensedAddress: editingLicence.licensedAddress || defaultAddress,
      authority: editingLicence.authority || 'Drugs Control Department, Govt. of NCT Delhi',
      scope: editingLicence.scope || '',
      issuedOn: editingLicence.issuedOn || '2025-01-01',
      validUntil: editingLicence.validUntil || '2029-12-31',
      documentName: editingLicence.documentName || 'Statutory_Certificate.pdf',
      documentPreviewUrl: editingLicence.documentPreviewUrl || '',
      coldChainVerified: Boolean(editingLicence.coldChainVerified),
      publicVisible: editingLicence.publicVisible !== false
    };
  }

  return {
    formType: '20',
    title: '',
    number: '',
    secondaryNumber: '',
    holderName: activeBranch?.ownerName || 'Dr. R. K. Verma (Medora Apothecary)',
    licensedAddress: defaultAddress,
    authority: 'Drugs Control Department, Govt. of NCT Delhi (South Zone)',
    scope: '',
    issuedOn: '2026-01-01',
    validUntil: '2029-12-31',
    documentName: 'New_Licence_Scan.pdf',
    documentPreviewUrl: '',
    coldChainVerified: false,
    publicVisible: true
  };
}

export default function LicenceFormModal({
  open,
  editingLicence,
  activeBranch,
  onClose,
  onSave
}) {
  const [form, setForm] = useState(() => buildInitialState(editingLicence, activeBranch));

  useEffect(() => {
    if (open) {
      setForm(buildInitialState(editingLicence, activeBranch));
    }
  }, [open, editingLicence, activeBranch]);

  const handleSyncAddress = () => {
    if (!activeBranch) return;
    setForm((prev) => ({
      ...prev,
      licensedAddress: `${activeBranch.address}, ${activeBranch.cityStatePin}`
    }));
    toast.success('Synced licensed address from active Store Profile');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.number.trim()) {
      toast.error('Please enter both Certificate Title and Registration Number.');
      return;
    }
    onSave({
      ...form,
      title: form.title.trim(),
      number: form.number.trim(),
      holderName: form.holderName.trim(),
      licensedAddress: form.licensedAddress.trim(),
      authority: form.authority.trim()
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingLicence ? `Edit ${editingLicence.title}` : 'Add Document / Statutory Licence'}
      description="Changes persist to localStorage and sync live to the public /licences page."
      maxWidth={680}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="lic-form-type"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Statutory Form Type
            </label>
            <select
              id="lic-form-type"
              value={form.formType}
              onChange={(e) => setForm((prev) => ({ ...prev, formType: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              {FORM_PRESETS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lic-number"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Licence / Registration Number *
            </label>
            <input
              id="lic-number"
              type="text"
              required
              placeholder="e.g. DL-ND/20/2026/048192"
              value={form.number}
              onChange={(e) => setForm((prev) => ({ ...prev, number: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="lic-title"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Certificate Title *
          </label>
          <input
            id="lic-title"
            type="text"
            required
            placeholder="e.g. Retail Drug Licence - Form 20"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="lic-holder"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Licence Holder Name
            </label>
            <input
              id="lic-holder"
              type="text"
              value={form.holderName}
              onChange={(e) => setForm((prev) => ({ ...prev, holderName: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="lic-authority"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Issuing Authority
            </label>
            <input
              id="lic-authority"
              type="text"
              value={form.authority}
              onChange={(e) => setForm((prev) => ({ ...prev, authority: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="lic-address"
              className="block font-label text-label-sm font-medium text-ink-charcoal"
            >
              Licensed Premises Address
            </label>
            <button
              type="button"
              onClick={handleSyncAddress}
              className="inline-flex items-center gap-1 font-label text-[11px] font-semibold text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              <RefreshCw size={11} aria-hidden="true" />
              <span>Sync Active Branch Address</span>
            </button>
          </div>
          <input
            id="lic-address"
            type="text"
            value={form.licensedAddress}
            onChange={(e) => setForm((prev) => ({ ...prev, licensedAddress: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="lic-issued"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Issued Date
            </label>
            <input
              id="lic-issued"
              type="date"
              value={form.issuedOn}
              onChange={(e) => setForm((prev) => ({ ...prev, issuedOn: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="lic-valid"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Valid Until *
            </label>
            <input
              id="lic-valid"
              type="date"
              required
              value={form.validUntil}
              onChange={(e) => setForm((prev) => ({ ...prev, validUntil: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="lic-scope"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Authorized Dispensing Scope
          </label>
          <textarea
            id="lic-scope"
            rows={2}
            value={form.scope}
            onChange={(e) => setForm((prev) => ({ ...prev, scope: e.target.value }))}
            placeholder="e.g. Retail sale of Schedule H, H1, and biological formulations"
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        {/* Document File Attachment */}
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
              Attached Certificate Scan
            </span>
            <span className="font-body text-body-sm text-muted-slate truncate block">
              {form.documentName}
            </span>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-page-canvas font-label text-label-sm font-semibold text-primary cursor-pointer shrink-0">
            <Upload size={14} aria-hidden="true" />
            <span>Upload PDF / Image</span>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                processUploadedLicenceFile(file, (payload) => {
                  setForm((prev) => ({
                    ...prev,
                    documentName: payload.documentName,
                    documentPreviewUrl: payload.documentPreviewUrl
                  }));
                  toast.success(`Attached ${payload.documentName}`);
                });
                e.target.value = '';
              }}
            />
          </label>
        </div>

        {/* Compliance Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Toggle
            checked={form.publicVisible}
            onChange={(val) => setForm((prev) => ({ ...prev, publicVisible: val }))}
            label="Show on Public /licences"
          />
          <Toggle
            checked={form.coldChainVerified}
            onChange={(val) => setForm((prev) => ({ ...prev, coldChainVerified: val }))}
            label="Cold-Chain Verified (2°C–8°C)"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent">
            {editingLicence ? 'Save Licence Changes' : 'Add Licence to Vault'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
