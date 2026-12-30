import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, Upload } from 'lucide-react';
import { Button, Drawer, Toggle } from '../../../../shared/ui';

const DOSAGE_OPTIONS = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Drops',
  'Injection Pen',
  'Inhaler',
  'Ointment / Cream',
  'Cleanser',
  'Test Strips',
  'Medical Device'
];

const IMAGE_PRESETS = [
  { label: 'Tablets Pack', url: '/images/med-augmentin.png' },
  { label: 'Capsule Strip', url: '/images/med-pand.png' },
  { label: 'OTC Strip', url: '/images/med-dolo.png' },
  { label: 'Insulin Pen', url: '/images/med-insulin-pen.png' },
  { label: 'Supplement', url: '/images/med-shelcal.png' },
  { label: 'BP Monitor', url: '/images/med-bp-monitor.png' },
  { label: 'Test Strips', url: '/images/med-accuchek.png' }
];

function buildFormState(editingMed, categories) {
  if (editingMed) {
    return {
      name: editingMed.name || '',
      brandName: editingMed.brandName || '',
      genericName: editingMed.genericName || '',
      manufacturer: editingMed.manufacturer || '',
      categoryId: editingMed.categoryId || categories[0]?.categoryId || 'cat_otc',
      strength: editingMed.strength || '',
      dosageForm: editingMed.dosageForm || 'Tablet',
      packSize: editingMed.packSize || 'Strip of 10',
      schedule: editingMed.schedule || 'OTC',
      storageType: editingMed.storageType || 'ROOM',
      storageInstructions: editingMed.storageInstructions || 'Store below 25°C in a dry place.',
      mrp: editingMed.mrp ?? 100,
      consumerSellingPrice: editingMed.consumerSellingPrice ?? editingMed.mrp ?? 100,
      qty: editingMed.qty ?? 0,
      batchNo: editingMed.batchNo || '',
      rackLocation: editingMed.rackLocation || 'Shelf A-01',
      expiryDate: editingMed.expiryDate || '2027-12-31',
      imageUrl: editingMed.imageUrl || '/images/med-augmentin.png',
      overview: editingMed.overview || '',
      dosageGuidance: editingMed.dosageGuidance || '',
      safetyWarnings: editingMed.safetyWarnings || '',
      isAvailable: editingMed.isAvailable !== false,
      publicVisible: editingMed.publicVisible !== false,
      featured: Boolean(editingMed.featured)
    };
  }

  return {
    name: '',
    brandName: '',
    genericName: '',
    manufacturer: '',
    categoryId: categories[0]?.categoryId || 'cat_otc',
    strength: '',
    dosageForm: 'Tablet',
    packSize: 'Strip of 10',
    schedule: 'OTC',
    storageType: 'ROOM',
    storageInstructions: 'Store below 25°C in a dry place away from direct sunlight.',
    mrp: 120,
    consumerSellingPrice: 112,
    qty: 30,
    batchNo: `MD-${String(Date.now()).slice(-5)}`,
    rackLocation: 'Shelf A-02',
    expiryDate: '2027-12-31',
    imageUrl: '/images/med-tablets-strip.png',
    overview: '',
    dosageGuidance: 'Use strictly as directed by a registered medical practitioner.',
    safetyWarnings: 'Keep out of reach of children. Check expiry before use.',
    isAvailable: true,
    publicVisible: true,
    featured: false
  };
}

export default function MedicineEditorDrawer({
  open,
  editingMedicine,
  categories = [],
  onClose,
  onSave
}) {
  const [form, setForm] = useState(() => buildFormState(editingMedicine, categories));

  useEffect(() => {
    if (open) {
      setForm(buildFormState(editingMedicine, categories));
    }
  }, [open, editingMedicine, categories]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a PNG, JPG, or WEBP medicine pack image.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Image must be under 1.5 MB for local demo storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result }));
        toast.success(`Pack image loaded (${file.name})`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.genericName.trim() || !form.strength.trim()) {
      toast.error('Please fill Medicine Name, Generic / Salt Name, and Strength.');
      return;
    }
    const mrpVal = Number(form.mrp);
    const sellVal = Number(form.consumerSellingPrice);
    if (Number.isNaN(mrpVal) || mrpVal <= 0) {
      toast.error('MRP must be a valid positive number.');
      return;
    }
    if (sellVal > mrpVal) {
      toast.error('Selling price cannot exceed printed MRP.');
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      brandName: form.brandName.trim() || form.name.trim().split(' ')[0],
      genericName: form.genericName.trim(),
      manufacturer: form.manufacturer.trim() || 'Authorized Distributor',
      strength: form.strength.trim(),
      packSize: form.packSize.trim() || 'Strip of 10',
      mrp: mrpVal,
      consumerSellingPrice: Number.isNaN(sellVal) || sellVal <= 0 ? mrpVal : sellVal,
      qty: Math.max(0, Number(form.qty) || 0)
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      subtitle="Slide-Over Catalog Editor"
      title={editingMedicine ? `Edit ${editingMedicine.name}` : 'Add New Medicine SKU'}
      width={540}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="medicine-editor-form" variant="accent">
            <RefreshCw size={15} aria-hidden="true" />
            <span>Save &amp; Sync Medicine</span>
          </Button>
        </>
      }
    >
      <form id="medicine-editor-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="med-name"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Medicine Name *
          </label>
          <input
            id="med-name"
            type="text"
            required
            placeholder="e.g. Augmentin 625 Duo Tablet"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="med-brand"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Brand Name
            </label>
            <input
              id="med-brand"
              type="text"
              placeholder="e.g. Augmentin"
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="med-generic"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Generic / Salt Composition *
            </label>
            <input
              id="med-generic"
              type="text"
              required
              placeholder="e.g. Amoxycillin + Clavulanate"
              value={form.genericName}
              onChange={(e) => setForm((p) => ({ ...p, genericName: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="med-mfr"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Manufacturer
            </label>
            <input
              id="med-mfr"
              type="text"
              placeholder="e.g. GlaxoSmithKline"
              value={form.manufacturer}
              onChange={(e) => setForm((p) => ({ ...p, manufacturer: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="med-cat"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Category
            </label>
            <select
              id="med-cat"
              value={form.categoryId}
              onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              {categories.map((cat) => (
                <option key={cat.categoryId} value={cat.categoryId}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="med-strength"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Strength *
            </label>
            <input
              id="med-strength"
              type="text"
              required
              placeholder="e.g. 625mg or 100 IU/ml"
              value={form.strength}
              onChange={(e) => setForm((p) => ({ ...p, strength: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="med-dosage"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Dosage Form
            </label>
            <select
              id="med-dosage"
              value={form.dosageForm}
              onChange={(e) => setForm((p) => ({ ...p, dosageForm: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              {DOSAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="med-pack"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Pack Size
            </label>
            <input
              id="med-pack"
              type="text"
              placeholder="Strip of 10"
              value={form.packSize}
              onChange={(e) => setForm((p) => ({ ...p, packSize: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="med-schedule"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Rx Schedule Requirement
            </label>
            <select
              id="med-schedule"
              value={form.schedule}
              onChange={(e) => setForm((p) => ({ ...p, schedule: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              <option value="OTC">OTC (No Prescription Required)</option>
              <option value="H">Schedule H (Rx Required)</option>
              <option value="H1">Schedule H1 (Strict Rx Register)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="med-storage"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Storage Condition
            </label>
            <select
              id="med-storage"
              value={form.storageType}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  storageType: e.target.value,
                  storageInstructions:
                    e.target.value === 'COLD'
                      ? 'Store refrigerated between 2°C and 8°C. Do not freeze.'
                      : 'Store below 25°C in a cool, dry place.'
                }))
              }
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              <option value="ROOM">Room Temperature (&lt;25°C)</option>
              <option value="COLD">Cold-Chain Refrigerated (2°C–8°C)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="med-storage-note"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Storage Note
            </label>
            <input
              id="med-storage-note"
              type="text"
              value={form.storageInstructions}
              onChange={(e) => setForm((p) => ({ ...p, storageInstructions: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Internal Inventory & Pricing Block */}
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3.5 flex flex-col gap-3">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted-slate">
            Internal Pricing &amp; Primary Batch Fields (Stripped on Public API)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="med-mrp"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Printed MRP (₹) *
              </label>
              <input
                id="med-mrp"
                type="number"
                step="0.01"
                min="1"
                value={form.mrp}
                onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="med-sell"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Selling Price (₹)
              </label>
              <input
                id="med-sell"
                type="number"
                step="0.01"
                min="1"
                value={form.consumerSellingPrice}
                onChange={(e) => setForm((p) => ({ ...p, consumerSellingPrice: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="med-qty"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Stock Qty
              </label>
              <input
                id="med-qty"
                type="number"
                min="0"
                value={form.qty}
                onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="med-batch"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Batch No.
              </label>
              <input
                id="med-batch"
                type="text"
                value={form.batchNo}
                onChange={(e) => setForm((p) => ({ ...p, batchNo: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="med-expiry"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Expiry Date
              </label>
              <input
                id="med-expiry"
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="med-rack"
                className="block font-label text-[11px] text-muted-slate mb-1"
              >
                Rack Location
              </label>
              <input
                id="med-rack"
                type="text"
                value={form.rackLocation}
                onChange={(e) => setForm((p) => ({ ...p, rackLocation: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>

        {/* Clinical Notes */}
        <div>
          <label
            htmlFor="med-overview"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Clinical Overview (Displayed on /medicines/:id)
          </label>
          <textarea
            id="med-overview"
            rows={2}
            value={form.overview}
            onChange={(e) => setForm((p) => ({ ...p, overview: e.target.value }))}
            placeholder="Brief therapeutic overview for patients..."
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        {/* Image Uploader + Presets */}
        <div className="border border-dashed border-primary/50 rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={form.imageUrl || '/images/med-augmentin.png'}
                onError={(e) => {
                  e.currentTarget.src = '/images/med-augmentin.png';
                }}
                alt="Medicine pack preview"
                className="w-12 h-12 rounded object-cover border border-border-architectural shrink-0 bg-stone-surface"
              />
              <div className="min-w-0">
                <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                  Pack Photograph
                </span>
                <span className="font-body text-[11px] text-muted-slate block">
                  Upload custom image or pick a studio preset below
                </span>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm font-semibold text-primary cursor-pointer shrink-0">
              <Upload size={13} aria-hidden="true" />
              <span>Upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {IMAGE_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setForm((p) => ({ ...p, imageUrl: preset.url }))}
                className={`px-2 py-0.5 rounded font-label text-[11px] border cursor-pointer transition-colors ${
                  form.imageUrl === preset.url
                    ? 'bg-primary-tint border-primary text-on-primary-tint font-semibold'
                    : 'bg-stone-surface border-border-architectural text-muted-slate hover:text-ink-charcoal'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visibility & Featured Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Toggle
            checked={form.isAvailable}
            onChange={(val) => setForm((p) => ({ ...p, isAvailable: val }))}
            label="Available"
          />
          <Toggle
            checked={form.publicVisible}
            onChange={(val) => setForm((p) => ({ ...p, publicVisible: val }))}
            label="Show on /medicines"
          />
          <Toggle
            checked={form.featured}
            onChange={(val) => setForm((p) => ({ ...p, featured: val }))}
            label="Featured on Home"
          />
        </div>
      </form>
    </Drawer>
  );
}
