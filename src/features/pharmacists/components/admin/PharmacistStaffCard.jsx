import { useRef } from 'react';
import toast from 'react-hot-toast';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import { Toggle } from '../../../../shared/ui';

function readPortraitFile(file, onSuccess) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    toast.error('Please upload a PNG, JPG, or WEBP portrait image.');
    return;
  }
  if (file.size > 1.5 * 1024 * 1024) {
    toast.error('Portrait image must be smaller than 1.5 MB for demo storage.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onSuccess(reader.result, file.name);
    }
  };
  reader.readAsDataURL(file);
}

function getQualificationBadgeClass(qual) {
  const upper = String(qual || '').toUpperCase();
  if (upper.includes('M.PHARM')) return 'bg-cerulean-tint text-on-cerulean-tint';
  if (upper.includes('B.PHARM')) return 'bg-amber-tint text-on-amber-tint';
  return 'bg-stone-surface border border-border-architectural text-ink-charcoal';
}

export default function PharmacistStaffCard({
  pharmacist,
  canDelete,
  onUploadPhoto,
  onToggleOnDuty,
  onSetPrimaryPublic,
  onTogglePublicVisible,
  onEdit,
  onOpenCertificate,
  onDelete
}) {
  const photoInputRef = useRef(null);
  const isPrimary = Boolean(pharmacist.isPrimaryPublic);
  const onDuty = Boolean(pharmacist.onDutyNow);
  const publicVisible = pharmacist.publicVisible !== false;

  return (
    <article
      className={`adm-card bg-card-surface border rounded-lg p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5 ${
        isPrimary
          ? 'border-primary/45 hover:border-primary/70'
          : 'border-border-architectural hover:border-primary/50'
      }`}
    >
      {/* Left: Portrait Uploader + Credentials */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
        <div
          className={`self-start shrink-0 p-1 rounded-lg border ${
            isPrimary
              ? 'border-dashed border-primary/60 bg-stone-surface'
              : 'border-border-architectural bg-stone-surface'
          }`}
        >
          <div className="overflow-hidden rounded border border-border-architectural">
            <img
              src={pharmacist.photoUrl || '/images/pharmacist-verma.png'}
              onError={(e) => {
                e.currentTarget.src = '/images/pharmacist-verma.png';
              }}
              alt={pharmacist.name}
              className="w-16 h-16 object-cover block transition-transform duration-200 hover:scale-105"
            />
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              readPortraitFile(file, (dataUrl, fileName) => {
                onUploadPhoto(pharmacist.pharmacistId, dataUrl, fileName);
              });
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="block w-full text-center font-label text-[10px] font-semibold text-primary hover:underline bg-transparent border-0 p-0 mt-1 cursor-pointer"
          >
            Upload Photo
          </button>
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="font-display text-headline-sm text-ink-charcoal leading-snug">
              {pharmacist.name}
            </h2>

            {isPrimary && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold">
                Primary Displayed Pharmacist (Govt Required)
              </span>
            )}

            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${getQualificationBadgeClass(
                pharmacist.qualification
              )}`}
            >
              {pharmacist.qualification || 'B.Pharm'}
            </span>

            {pharmacist.shiftSummary && (
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                  onDuty
                    ? 'bg-primary-tint text-on-primary-tint font-medium'
                    : 'bg-stone-surface border border-border-architectural text-ink-charcoal'
                }`}
              >
                {pharmacist.shiftSummary}
              </span>
            )}
          </div>

          <span className="font-label text-label-sm text-muted-slate tabular-nums">
            State Council Reg. No:{' '}
            <strong className="font-semibold text-ink-charcoal">{pharmacist.regNo}</strong> ·{' '}
            {pharmacist.roleTitle || 'Registered Dispensing Pharmacist'}
          </span>

          {Array.isArray(pharmacist.specializations) && pharmacist.specializations.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              {pharmacist.specializations.slice(0, 3).map((spec) => (
                <span
                  key={spec}
                  className="px-2 py-0.5 rounded bg-page-canvas border border-border-architectural font-body text-[11px] text-muted-slate"
                >
                  {spec}
                </span>
              ))}
              {pharmacist.experienceYrs ? (
                <span className="font-label text-[11px] text-muted-slate tabular-nums ml-1">
                  {pharmacist.experienceYrs} yrs exp.
                </span>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Right: On-Duty + Primary Public Toggles + Action Buttons */}
      <div className="flex flex-wrap items-center gap-4 pt-3 xl:pt-0 border-t xl:border-t-0 border-border-architectural shrink-0">
        <Toggle
          checked={onDuty}
          onChange={() => onToggleOnDuty(pharmacist)}
          label={onDuty ? 'On Duty' : 'Off Duty'}
          ariaLabel={`Toggle on-duty status for ${pharmacist.name}`}
        />

        <Toggle
          checked={isPrimary}
          onChange={() => onSetPrimaryPublic(pharmacist)}
          label={isPrimary ? 'Primary Public' : 'Set Primary'}
          ariaLabel={`Set ${pharmacist.name} as primary public pharmacist`}
        />

        {!isPrimary && (
          <Toggle
            checked={publicVisible}
            onChange={() => onTogglePublicVisible(pharmacist)}
            label={publicVisible ? 'Public' : 'Hidden'}
            ariaLabel={`Show ${pharmacist.name} on public website`}
          />
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(pharmacist)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-architectural bg-stone-surface hover:bg-page-canvas font-label text-label-sm font-medium text-ink-charcoal cursor-pointer transition-colors"
          >
            <Pencil size={13} aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCertificate(pharmacist)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-primary-tint font-label text-label-sm font-semibold text-primary cursor-pointer transition-colors"
          >
            <FileText size={13} aria-hidden="true" />
            <span>Certificate PDF</span>
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(pharmacist)}
              aria-label={`Delete ${pharmacist.name}`}
              className="inline-flex items-center justify-center px-2 py-1.5 rounded border border-accent-terracotta/40 bg-terracotta-tint hover:bg-accent-terracotta-strong text-on-terracotta-tint hover:text-on-accent-terracotta font-label text-label-sm cursor-pointer transition-colors"
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
