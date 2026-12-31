import { useRef } from 'react';
import { Eye, FileText, Pencil, Snowflake, Trash2, Upload } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../../core/utils/formatters';
import { Toggle } from '../../../../shared/ui';
import { processUploadedLicenceFile } from './LicenceUploadDropzone';

function getStatusPill(status) {
  if (status === 'EXPIRED') {
    return {
      label: 'Expired',
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (status === 'RENEW_SOON') {
    return {
      label: 'Renew Soon',
      className: 'bg-amber-tint text-on-amber-tint'
    };
  }
  return {
    label: 'Active',
    className: 'bg-primary-tint text-on-primary-tint'
  };
}

export default function LicenceCrudCard({
  licence,
  onTogglePublic,
  onPreview,
  onEdit,
  onReplaceDocument,
  onDelete
}) {
  const fileRef = useRef(null);
  const statusPill = getStatusPill(licence.status);
  const isRenewUrgent = licence.status === 'RENEW_SOON' || licence.status === 'EXPIRED';

  const iconColor =
    licence.status === 'EXPIRED'
      ? 'text-accent-terracotta-strong'
      : licence.status === 'RENEW_SOON'
      ? 'text-amber-turmeric'
      : licence.coldChainVerified
      ? 'text-cerulean-blue'
      : 'text-primary';

  return (
    <article className="adm-card w-full bg-card-surface border border-border-architectural hover:border-primary/45 rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
      {/* Header Row + Thumbnail */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${statusPill.className}`}
            >
              {statusPill.label}
            </span>
            {licence.coldChainVerified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cerulean-tint text-on-cerulean-tint font-label text-label-sm font-semibold">
                <Snowflake size={12} className="text-cerulean-blue" aria-hidden="true" />
                <span>Cold Chain Verified</span>
              </span>
            )}
          </div>

          <h2 className="font-display text-headline-sm text-ink-charcoal leading-snug">
            {licence.title}
          </h2>
          <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums block mt-1 break-all">
            {licence.number}
          </span>
          {licence.secondaryNumber && (
            <span className="font-body text-[12px] text-muted-slate tabular-nums block mt-0.5">
              {licence.secondaryNumber}
            </span>
          )}
        </div>

        {/* Clickable Document Thumbnail */}
        <button
          type="button"
          onClick={() => onPreview(licence)}
          aria-label={`Preview document for ${licence.title}`}
          className="adm-press w-14 h-16 rounded border border-border-architectural bg-stone-surface hover:border-primary hover:scale-105 flex flex-col items-center justify-center shrink-0 overflow-hidden cursor-pointer transition-transform duration-150 p-0"
        >
          {licence.documentPreviewUrl && licence.documentPreviewUrl.startsWith('data:image/') ? (
            <img
              src={licence.documentPreviewUrl}
              alt={`${licence.title} scan`}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <FileText size={19} className={iconColor} aria-hidden="true" />
              <span className="font-label text-[10px] font-semibold text-muted-slate mt-0.5">
                PDF
              </span>
            </>
          )}
        </button>
      </div>

      {/* Metadata Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-surface border border-border-architectural rounded-lg p-3.5 text-body-sm">
        <div className="min-w-0">
          <span className="font-label text-label-sm text-muted-slate block">
            Licence Holder Name
          </span>
          <span className="font-label text-label-sm font-semibold text-ink-charcoal block mt-0.5">
            {licence.holderName || 'Dr. R. K. Verma (Medora Apothecary)'}
          </span>
        </div>

        <div className="min-w-0">
          <span className="font-label text-label-sm text-muted-slate block">Valid Until</span>
          <span
            className={`font-label text-label-md font-semibold tabular-nums block mt-0.5 ${
              licence.status === 'EXPIRED'
                ? 'text-accent-terracotta-strong'
                : licence.status === 'RENEW_SOON'
                ? 'text-amber-turmeric'
                : 'text-ink-charcoal'
            }`}
          >
            {formatDateDDMMMYYYY(licence.validUntil)}
            {typeof licence.daysUntilExpiry === 'number' && licence.daysUntilExpiry <= 60 && (
              <span className="font-body text-[11px] font-normal ml-1.5">
                ({licence.daysUntilExpiry < 0 ? 'Expired' : `${licence.daysUntilExpiry}d left`})
              </span>
            )}
          </span>
        </div>

        <div className="sm:col-span-2 pt-2 border-t border-border-architectural min-w-0">
          <span className="font-label text-label-sm text-muted-slate block">
            Licensed Shop Address (Synced)
          </span>
          <span className="font-body text-body-sm text-ink-charcoal block mt-0.5 leading-snug">
            {licence.licensedAddress ||
              'M-14, Ground Floor, Greater Kailash Part II, New Delhi 110048'}
          </span>
        </div>

        <div className="sm:col-span-2 pt-2 border-t border-border-architectural flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span className="text-muted-slate truncate">
            Authority: <strong className="font-medium text-ink-charcoal">{licence.authority}</strong>
          </span>
          <span className="font-label text-[11px] text-primary truncate max-w-[190px]">
            {licence.documentName || 'Certificate.pdf'}
          </span>
        </div>
      </div>

      {/* Footer Controls: Public Toggle + Preview / Edit / Replace / Delete */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-architectural">
        <Toggle
          checked={licence.publicVisible !== false}
          onChange={() => onTogglePublic(licence)}
          label={licence.publicVisible !== false ? 'Show on Public Site' : 'Hidden on Public Site'}
          ariaLabel={`Toggle public visibility for ${licence.title}`}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPreview(licence)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border-architectural bg-stone-surface hover:bg-page-canvas font-label text-label-sm font-medium text-ink-charcoal cursor-pointer transition-colors"
          >
            <Eye size={13} aria-hidden="true" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(licence)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm font-medium text-ink-charcoal cursor-pointer transition-colors"
          >
            <Pencil size={13} aria-hidden="true" />
            <span>Edit</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              processUploadedLicenceFile(file, (payload) => {
                onReplaceDocument(licence.licenceId, payload);
              });
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-label text-label-sm font-semibold cursor-pointer transition-colors ${
              isRenewUrgent
                ? 'bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta border border-transparent'
                : 'bg-card-surface hover:bg-primary-tint text-primary border border-border-architectural'
            }`}
          >
            <Upload size={13} aria-hidden="true" />
            <span>Replace PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(licence)}
            aria-label={`Delete ${licence.title}`}
            className="inline-flex items-center justify-center px-2 py-1 rounded border border-accent-terracotta/40 bg-terracotta-tint hover:bg-accent-terracotta-strong text-on-terracotta-tint hover:text-on-accent-terracotta font-label text-label-sm cursor-pointer transition-colors"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
