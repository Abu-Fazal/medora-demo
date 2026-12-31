import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Modal } from '../../../shared/ui';

function buildInitialBatch(editingBatch, medicines) {
  if (editingBatch) {
    return {
      medicineId: editingBatch.medicineId,
      batchNo: editingBatch.batchNo || '',
      expiryDate: editingBatch.expiryDate || '2027-12-31',
      qty: editingBatch.qty ?? 0,
      reorderLevel: editingBatch.reorderLevel ?? 15,
      rackLocation: editingBatch.rackLocation || 'Shelf A-01'
    };
  }

  return {
    medicineId: medicines[0]?.medicineId || '',
    batchNo: `BT-${String(Date.now()).slice(-5)}`,
    expiryDate: '2028-03-31',
    qty: 30,
    reorderLevel: 15,
    rackLocation: 'Shelf A-04'
  };
}

export default function BatchFormModal({
  open,
  editingBatch,
  medicines = [],
  onClose,
  onSave
}) {
  const [form, setForm] = useState(() => buildInitialBatch(editingBatch, medicines));

  useEffect(() => {
    if (open) {
      setForm(buildInitialBatch(editingBatch, medicines));
    }
  }, [open, editingBatch, medicines]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.medicineId || !form.batchNo.trim() || !form.expiryDate) {
      toast.error('Please select a Medicine, enter a Batch No., and set an Expiry Date.');
      return;
    }

    onSave({
      medicineId: form.medicineId,
      batchNo: form.batchNo.trim().toUpperCase(),
      expiryDate: form.expiryDate,
      qty: Math.max(0, Number(form.qty) || 0),
      reorderLevel: Math.max(1, Number(form.reorderLevel) || 10),
      rackLocation: form.rackLocation.trim() || 'Shelf A-01'
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingBatch ? `Update Batch ${editingBatch.batchNo}` : 'Log New Inventory Batch'}
      description="FEFO priority and public stock status recalculate automatically on save."
      maxWidth={540}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="batch-med"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Medicine SKU *
          </label>
          {editingBatch ? (
            <input
              id="batch-med"
              type="text"
              readOnly
              value={`${editingBatch.medicineName}${
                editingBatch.strength ? ` (${editingBatch.strength})` : ''
              }`}
              className="w-full rounded border border-border-architectural bg-stone-surface px-3 py-2 font-body text-body-sm text-ink-charcoal"
            />
          ) : (
            <select
              id="batch-med"
              value={form.medicineId}
              onChange={(e) => setForm((p) => ({ ...p, medicineId: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            >
              {medicines.map((m) => (
                <option key={m.medicineId} value={m.medicineId}>
                  {m.name} ({m.strength})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="batch-no"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Batch Number *
            </label>
            <input
              id="batch-no"
              type="text"
              required
              placeholder="e.g. AG-2614E"
              value={form.batchNo}
              onChange={(e) => setForm((p) => ({ ...p, batchNo: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="batch-expiry"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Expiry Date *
            </label>
            <input
              id="batch-expiry"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="batch-qty"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Shelf Quantity *
            </label>
            <input
              id="batch-qty"
              type="number"
              min="0"
              required
              value={form.qty}
              onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="batch-reorder"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Reorder Alert Threshold
            </label>
            <input
              id="batch-reorder"
              type="number"
              min="1"
              value={form.reorderLevel}
              onChange={(e) => setForm((p) => ({ ...p, reorderLevel: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="batch-rack"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Rack / Cold-Chain Tray Location
          </label>
          <input
            id="batch-rack"
            type="text"
            placeholder="e.g. Shelf A-04 or Fridge #1 Tray-A"
            value={form.rackLocation}
            onChange={(e) => setForm((p) => ({ ...p, rackLocation: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent">
            {editingBatch ? 'Save Batch Changes' : 'Log Batch to Inventory'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
