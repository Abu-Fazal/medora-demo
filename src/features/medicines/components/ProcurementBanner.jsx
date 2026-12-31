import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { storeService } from '../../../services';
import { CardReveal, CropTextReveal, CubertoButton } from '../../../shared/animations';
import { Button, Input, Modal } from '../../../shared/ui';

export default function ProcurementBanner({ branch, openExternal = false, onCloseExternal }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [refId, setRefId] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    molecule: '',
    notes: ''
  });

  const isOpen = internalOpen || openExternal;

  const handleClose = () => {
    setInternalOpen(false);
    onCloseExternal?.();
    setRefId('');
    setForm({ fullName: '', phone: '', molecule: '', notes: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.molecule.trim()) {
      toast.error('Please fill name, phone, and medicine or molecule name.');
      return;
    }
    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: form.fullName.trim(),
      contact: form.phone.trim(),
      topic: 'Special Order Procurement (24h C&F)',
      medicineName: form.molecule.trim(),
      message: `${form.molecule.trim()}${form.notes.trim() ? ` — ${form.notes.trim()}` : ''}`
    });
    if (res.ok) {
      setRefId(res.data.inquiryId);
      toast.success('Special procurement request submitted to GK-II counter desk.');
    }
  };

  return (
    <>
      <CardReveal y={48} duration={1.5}>
        <div
          id="procurement-banner"
          className="bg-accent-terracotta rounded-xl p-4 sm:p-6 border border-border-architectural"
        >
          <div className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="min-w-0">
              <CropTextReveal
                as="h2"
                variant="heading"
                text="Can't find your medicine? Request procurement"
                accentPhrase="Request procurement"
                accentClassName="text-primary"
                className="font-display text-[20px] sm:text-headline-md text-ink-charcoal leading-snug"
              />
              <CropTextReveal
                as="p"
                variant="paragraph"
                delay={0.14}
                text={`Send us the molecule or oncology/biologic brand name. Our ${branch?.shortName || 'GK-II'} desk confirms authorized distributor ETA within 20 minutes.`}
                className="font-body text-body-sm text-muted-slate mt-1.5 leading-relaxed"
              />
            </div>
            <CubertoButton
              type="button"
              variant="accent"
              onClick={() => setInternalOpen(true)}
              trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
              className="w-full md:w-auto shrink-0 px-5 py-2.5 text-label-lg"
            >
              Request Special Order
            </CubertoButton>
          </div>
        </div>
      </CardReveal>

      <Modal
        open={isOpen}
        onClose={handleClose}
        title="Special Order & Rare Stock Procurement"
        description="Direct C&F authorized distributor sourcing within 24 hours after Rx check"
      >
        {refId ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <span className="w-12 h-12 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
              <CheckCircle2 size={24} />
            </span>
            <div>
              <h3 className="font-display text-headline-sm text-ink-charcoal">
                Procurement Request Queued
              </h3>
              <p className="font-body text-body-sm text-muted-slate mt-1">
                Reference <strong className="tabular-nums text-ink-charcoal">{refId}</strong> has
                been assigned to our procurement desk. You will receive distributor ETA confirmation
                within 20 minutes.
              </p>
            </div>
            <Button variant="primary" onClick={handleClose}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="proc-molecule"
              label="Medicine Brand or Generic Salt Name"
              placeholder="e.g. Humalog KwikPen, Osimertinib 80mg..."
              value={form.molecule}
              onChange={(e) => setForm((s) => ({ ...s, molecule: e.target.value }))}
              required
            />
            <Input
              id="proc-name"
              label="Patient / Attendant Name"
              placeholder="e.g. Vikram Malhotra"
              value={form.fullName}
              onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
              required
            />
            <Input
              id="proc-phone"
              label="Mobile / WhatsApp Number"
              placeholder="+91 98110 XXXXX"
              tabular
              value={form.phone}
              onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
              required
            />
            <Input
              id="proc-notes"
              label="Pack Quantity or Cold-Chain Notes (Optional)"
              placeholder="e.g. Need 2 vials with gel-pack pickup tomorrow morning"
              multiline
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((s) => ({ ...s, notes: e.target.value }))}
            />
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Submit Procurement Request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
