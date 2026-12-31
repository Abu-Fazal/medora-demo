import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';

export default function GrievanceOfficerCard({ branch, chiefPharmacist }) {
  const [emailCopied, setEmailCopied] = useState(false);

  const officerName = chiefPharmacist?.name || 'Dr. R. K. Verma';
  const officerRole = chiefPharmacist?.role || 'Chief Pharmacist & Compliance Lead';
  const storeName = branch?.name || 'Medora Apothecary & Retail Pharmacy';
  const addressLine = `${branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'}, ${
    branch?.cityStatePin || 'New Delhi, Delhi 110048'
  }`;
  const privacyEmail = branch?.privacyEmail || 'privacy@medorapharmacy.in';
  const phone = branch?.phone || '+91 11 4082 9100';
  const telHref = `tel:${phone.replace(/\s+/g, '')}`;

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(privacyEmail);
      }
    } catch {
      // Clipboard fallback still confirms cleanly
    }
    setEmailCopied(true);
    toast.success(`Copied ${privacyEmail}`);
    setTimeout(() => setEmailCopied(false), 2400);
  };

  return (
    <div className="cb-bento-card bg-stone-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-headline-sm text-ink-charcoal leading-snug">
            {officerName} · {officerRole}
          </h3>
          <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
            {storeName}, {addressLine}
          </p>
        </div>

        <span className="self-start px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm font-semibold tabular-nums shrink-0">
          48-hr Response SLA
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border-architectural">
        <div className="min-w-0">
          <span className="font-label text-label-sm text-muted-slate block mb-1">
            Direct Privacy Email
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={`mailto:${privacyEmail}`}
              className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-primary hover:underline break-all"
            >
              <Mail size={14} className="shrink-0" aria-hidden="true" />
              <span>{privacyEmail}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy ${privacyEmail}`}
              className="print:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded bg-card-surface border border-border-architectural font-label text-label-sm text-ink-charcoal hover:bg-page-canvas cursor-pointer transition-colors"
            >
              {emailCopied ? (
                <Check size={12} className="text-primary" aria-hidden="true" />
              ) : (
                <Copy size={12} className="text-muted-slate" aria-hidden="true" />
              )}
              <span>{emailCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <span className="font-label text-label-sm text-muted-slate block mb-1">
            Compliance Desk Phone
          </span>
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-ink-charcoal hover:text-primary tabular-nums transition-colors"
          >
            <Phone size={14} className="text-primary shrink-0" aria-hidden="true" />
            <span>{phone}</span>
          </a>
        </div>
      </div>

      <div className="print:hidden pt-3 border-t border-border-architectural flex flex-wrap items-center justify-between gap-3 font-label text-label-sm">
        <span className="text-muted-slate">
          Need to request record access or deletion?
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to={PUBLIC_ROUTES.CONTACT}
            className="font-semibold text-primary hover:underline"
          >
            Open Contact Desk →
          </Link>
          <Link
            to={PUBLIC_ROUTES.TERMS}
            className="font-semibold text-ink-charcoal hover:text-primary transition-colors"
          >
            Terms &amp; Conditions
          </Link>
        </div>
      </div>
    </div>
  );
}
