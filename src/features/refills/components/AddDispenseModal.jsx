import { useState } from 'react';
import toast from 'react-hot-toast';
import { DEMO_REFERENCE_DATE } from '../../../core/config/constants';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { addDaysYMD } from '../../../services/patientCare.service';
import { Button, Modal } from '../../../shared/ui';

const DURATION_PRESETS = [7, 14, 15, 30, 45, 60];

export default function AddDispenseModal({ open, medicines = [], activeBranch, onClose, onSave }) {
  const [form, setForm] = useState({
    customerName: '',
    phone: '+91 ',
    email: '',
    medicineId: medicines[0]?.medicineId || '',
    customMedicineName: '',
    quantityDispensed: '1 Strip (15 Tabs)',
    dosageSchedule: '1 tablet daily after breakfast',
    purchaseDate: DEMO_REFERENCE_DATE,
    durationDays: '15',
    fulfillmentType: 'Counter Pickup',
    staffNote: ''
  });

  const endDate = addDaysYMD(form.purchaseDate || DEMO_REFERENCE_DATE, Number(form.durationDays) || 15);
  const nextVisitDate = addDaysYMD(endDate, -1);

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedMed = medicines.find((m) => m.medicineId === form.medicineId);
    const medName = form.customMedicineName.trim() || selectedMed?.name || '';

    if (!form.customerName.trim() || form.customerName.trim().length < 2) {
      toast.error('Please enter customer name.');
      return;
    }
    if (form.phone.replace(/[^\d]/g, '').length < 10) {
      toast.error('Please enter a valid 10-digit customer phone number.');
      return;
    }
    if (!medName) {
      toast.error('Please select or enter medicine name.');
      return;
    }

    onSave({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      branchId: activeBranch?.branchId || 'branch_gk2',
      medicineId: selectedMed?.medicineId || '',
      medicineName: medName,
      quantityDispensed: form.quantityDispensed.trim() || '1 Pack',
      dosageSchedule: form.dosageSchedule.trim() || 'As directed by physician',
      purchaseDate: form.purchaseDate || DEMO_REFERENCE_DATE,
      durationDays: Math.max(1, Number(form.durationDays) || 15),
      fulfillmentType: form.fulfillmentType,
      orderStatus: 'DISPENSED',
      staffNote: form.staffNote.trim(),
      createdByAdmin: true
    });

    setForm({
      customerName: '',
      phone: '+91 ',
      email: '',
      medicineId: medicines[0]?.medicineId || '',
      customMedicineName: '',
      quantityDispensed: '1 Strip (15 Tabs)',
      dosageSchedule: '1 tablet daily after breakfast',
      purchaseDate: DEMO_REFERENCE_DATE,
      durationDays: '15',
      fulfillmentType: 'Counter Pickup',
      staffNote: ''
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Daily Customer Dispense"
      description="Record which medicine a customer bought, for how many days, and auto-schedule their refill reminder."
      maxWidth={580}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="disp-name"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Customer / Patient Name *
            </label>
            <input
              id="disp-name"
              type="text"
              required
              value={form.customerName}
              onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
              placeholder="e.g. Ramesh Agarwal"
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label
              htmlFor="disp-phone"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Mobile / WhatsApp Number *
            </label>
            <input
              id="disp-phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 98110 XXXXX"
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="disp-med"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Medicine from Catalog *
            </label>
            <select
              id="disp-med"
              value={form.medicineId}
              onChange={(e) => setForm((p) => ({ ...p, medicineId: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
            >
              {medicines.map((m) => (
                <option key={m.medicineId} value={m.medicineId}>
                  {m.name} ({m.packSize})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="disp-qty"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Quantity Dispensed
            </label>
            <input
              id="disp-qty"
              type="text"
              value={form.quantityDispensed}
              onChange={(e) => setForm((p) => ({ ...p, quantityDispensed: e.target.value }))}
              placeholder="e.g. 2 Strips (30 Tabs)"
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="disp-date"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Purchase Date (Kab Li) *
            </label>
            <input
              id="disp-date"
              type="date"
              required
              value={form.purchaseDate}
              onChange={(e) => setForm((p) => ({ ...p, purchaseDate: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label
              htmlFor="disp-days"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Duration in Days (Kitne Din Ki) *
            </label>
            <input
              id="disp-days"
              type="number"
              min="1"
              max="180"
              required
              value={form.durationDays}
              onChange={(e) => setForm((p) => ({ ...p, durationDays: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DURATION_PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setForm((p) => ({ ...p, durationDays: String(d) }))}
              className={`px-2.5 py-1 rounded-full border font-label text-[11px] font-semibold cursor-pointer tabular-nums ${
                Number(form.durationDays) === d
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-stone-surface text-ink-charcoal border-border-architectural hover:bg-primary-tint'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>

        {/* Auto-calculated End Date & Visit Date Preview */}
        <div className="rounded-lg bg-primary-tint/50 border border-primary/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-label text-label-sm tabular-nums">
          <span>
            Medicine Ends: <strong className="text-accent-terracotta-strong">{formatDateDDMMMYYYY(endDate)}</strong>
          </span>
          <span>
            Next Visit Due: <strong className="text-primary">{formatDateDDMMMYYYY(nextVisitDate)}</strong>
          </span>
        </div>

        <div>
          <label
            htmlFor="disp-dosage"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Dosage &amp; Notes
          </label>
          <input
            id="disp-dosage"
            type="text"
            value={form.dosageSchedule}
            onChange={(e) => setForm((p) => ({ ...p, dosageSchedule: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent">
            Save &amp; Track Refill
          </Button>
        </div>
      </form>
    </Modal>
  );
}
