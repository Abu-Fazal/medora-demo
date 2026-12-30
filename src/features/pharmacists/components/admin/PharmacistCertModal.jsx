import toast from 'react-hot-toast';
import { Award, Copy, Printer, ShieldCheck, Upload } from 'lucide-react';
import { Badge, Button, Modal } from '../../../../shared/ui';

export default function PharmacistCertModal({ pharmacist, branch, onClose, onReplaceCertFile }) {
  if (!pharmacist) return null;

  const handleCopyReg = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(pharmacist.regNo);
      }
    } catch {
      // Safe demo fallback
    }
    toast.success(`Copied Reg. No. ${pharmacist.regNo}`);
  };

  return (
    <Modal
      open={Boolean(pharmacist)}
      onClose={onClose}
      title={`${pharmacist.name} · Registration Certificate`}
      description={pharmacist.certificateFile || 'State_Pharmacy_Council_Registration.pdf'}
      maxWidth={640}
      footer={
        <>
          <label className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-lg font-semibold text-primary cursor-pointer transition-colors">
            <Upload size={15} aria-hidden="true" />
            <span>Replace PDF</span>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                onReplaceCertFile(pharmacist.pharmacistId, file.name);
              }}
            />
          </label>
          <Button variant="secondary" onClick={handleCopyReg}>
            <Copy size={15} aria-hidden="true" />
            <span>Copy Reg. No.</span>
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer size={15} aria-hidden="true" />
            <span>Print</span>
          </Button>
        </>
      }
    >
      <div className="bg-page-canvas border-2 border-forest-pine rounded-lg p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-architectural pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-forest-pine text-on-forest-pine inline-flex items-center justify-center shrink-0">
              <Award size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[11px] uppercase tracking-[0.08em] text-muted-slate">
                {pharmacist.council || 'Delhi State Pharmacy Council'}
              </p>
              <h3 className="font-display text-headline-sm text-ink-charcoal mt-0.5">
                Registered Pharmacist Certificate
              </h3>
            </div>
          </div>
          <Badge variant="primary" dot>
            Verified Active
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-card-surface border border-border-architectural rounded-lg p-4">
          <div>
            <span className="font-label text-label-sm text-muted-slate block">Registered Name</span>
            <span className="font-display text-[16px] font-bold text-ink-charcoal block mt-0.5">
              {pharmacist.name}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Registration Number
            </span>
            <span className="font-display text-[16px] font-bold text-primary tabular-nums block mt-0.5">
              {pharmacist.regNo}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">Qualification</span>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block mt-0.5">
              {pharmacist.qualification}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Dispensing Establishment
            </span>
            <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
              {branch?.name || 'Medora Apothecary & Retail Pharmacy'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Section 42 Pharmacy Act, 1948 Compliant</span>
          </span>
          <span className="font-label text-[11px] text-muted-slate tabular-nums">
            {pharmacist.certificateFile || 'Registration_Certificate.pdf'}
          </span>
        </div>
      </div>
    </Modal>
  );
}
