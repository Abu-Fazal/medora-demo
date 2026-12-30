import toast from 'react-hot-toast';
import { CheckCircle2, Copy, Printer, ShieldCheck } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { Badge, Button, Modal } from '../../../shared/ui';

export default function LicencePdfModal({ licence, branch, onClose }) {
  if (!licence) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(licence.number);
      }
    } catch {
      // Safe fallback
    }
    toast.success(`Copied ${licence.number}`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      open={Boolean(licence)}
      onClose={onClose}
      title={licence.title}
      description={`Digital Statutory Document Copy · ${licence.documentName || 'Verified_Certificate.pdf'}`}
      maxWidth={680}
      footer={
        <>
          <Button variant="secondary" onClick={handleCopy}>
            <Copy size={15} aria-hidden="true" />
            <span>Copy Registration ID</span>
          </Button>
          <Button variant="primary" onClick={handlePrint}>
            <Printer size={15} aria-hidden="true" />
            <span>Print Certificate</span>
          </Button>
        </>
      }
    >
      {/* Authentic Framed Statutory Certificate Preview Sheet */}
      <div className="bg-page-canvas border-2 border-forest-pine rounded-lg p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-architectural pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-forest-pine text-on-forest-pine inline-flex items-center justify-center shrink-0">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[11px] uppercase tracking-[0.08em] text-muted-slate">
                Government of NCT Delhi · Statutory Registry Copy
              </p>
              <h3 className="font-display text-headline-sm text-ink-charcoal mt-0.5">
                {licence.title}
              </h3>
            </div>
          </div>
          <Badge variant={licence.status === 'EXPIRED' ? 'terracotta' : 'primary'} dot>
            {licence.status === 'EXPIRED' ? 'Expired' : 'Verified Active'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-card-surface border border-border-architectural rounded-lg p-4">
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Registration / Licence No.
            </span>
            <span className="font-display text-[17px] font-bold text-ink-charcoal tabular-nums break-words block mt-0.5">
              {licence.number}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Validity Period
            </span>
            <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums block mt-0.5">
              {formatDateDDMMMYYYY(licence.issuedOn)} – {formatDateDDMMMYYYY(licence.validUntil)}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Licence Holder &amp; Establishment
            </span>
            <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
              {licence.holderName || branch?.ownerName || 'Dr. R. K. Verma (Medora Apothecary)'}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-muted-slate block">
              Issuing Authority
            </span>
            <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
              {licence.authority}
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="font-label text-label-sm text-muted-slate block">
              Licensed Premises Address
            </span>
            <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
              {licence.licensedAddress ||
                `${branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'}, ${branch?.cityStatePin || 'New Delhi 110048'}`}
            </span>
          </div>
          {licence.scope && (
            <div className="sm:col-span-2">
              <span className="font-label text-label-sm text-muted-slate block">
                Authorized Dispensing Scope
              </span>
              <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
                {licence.scope}
              </span>
            </div>
          )}
        </div>

        {licence.documentPreviewUrl && licence.documentPreviewUrl.startsWith('data:image/') && (
          <div className="rounded-lg border border-border-architectural overflow-hidden bg-card-surface">
            <img
              src={licence.documentPreviewUrl}
              alt={`Uploaded scan for ${licence.title}`}
              className="w-full max-h-[300px] object-contain bg-stone-surface"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-architectural text-body-sm">
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>Original hardcopy framed at GK-II Dispensing Counter</span>
          </span>
          <span className="font-label text-[11px] text-muted-slate tabular-nums">
            File: {licence.documentName || 'Statutory_Certificate.pdf'}
          </span>
        </div>
      </div>
    </Modal>
  );
}
