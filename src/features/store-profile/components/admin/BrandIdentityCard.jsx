import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Copy, Upload } from 'lucide-react';

const DEFAULT_PHOTO_SLOTS = [
  { slot: 1, label: '1. Exterior', url: '/images/storefront-exterior.png' },
  { slot: 2, label: '2. Counter', url: '/images/home-counter.png' },
  { slot: 3, label: '3. Consult', url: '/images/consultation-desk.png' },
  { slot: 4, label: '4. Storage', url: '/images/medicine-racks.png' }
];

function readImageAsDataUrl(file, onLoaded) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    toast.error('Please select a valid image file (PNG, JPG, WEBP, or SVG).');
    return;
  }
  if (file.size > 1.5 * 1024 * 1024) {
    toast.error('Please choose an image smaller than 1.5 MB for local demo storage.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoaded(reader.result, file.name);
    }
  };
  reader.readAsDataURL(file);
}

export default function BrandIdentityCard({ draft, onChangeField, onUpdatePhotoSlot }) {
  const [urlCopied, setUrlCopied] = useState(false);
  const squareLogoInputRef = useRef(null);
  const wordmarkInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const activeSlotRef = useRef(1);

  const photos = DEFAULT_PHOTO_SLOTS.map((def) => {
    const existing = (draft.photos || []).find((p) => p.slot === def.slot);
    return existing ? { ...def, ...existing, shortLabel: def.label } : { ...def, shortLabel: def.label };
  });

  const handleCopyUrl = async () => {
    const url = draft.websiteUrl || 'https://medorapharmacy.in';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard fallback still notifies cleanly
    }
    setUrlCopied(true);
    toast.success(`Copied ${url}`);
    setTimeout(() => setUrlCopied(false), 2200);
  };

  const triggerPhotoUpload = (slotNumber) => {
    activeSlotRef.current = slotNumber;
    photoInputRef.current?.click();
  };

  return (
    <section
      aria-labelledby="brand-identity-heading"
      className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 pb-4 border-b border-border-architectural">
        <div>
          <h2 id="brand-identity-heading" className="font-display text-headline-sm text-ink-charcoal">
            1. Brand &amp; Legal Identity
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Medical store name, owner, editorial tagline, logos, and counter URL
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold shrink-0">
          Public Header
        </span>
      </div>

      {/* Text Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="input-store-name"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Medical Store Name
          </label>
          <input
            id="input-store-name"
            type="text"
            value={draft.name || ''}
            onChange={(e) => onChangeField('name', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-owner-name"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Owner / Founder Name
          </label>
          <input
            id="input-owner-name"
            type="text"
            value={draft.ownerName || ''}
            onChange={(e) => onChangeField('ownerName', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-tagline"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Tagline
          </label>
          <input
            id="input-tagline"
            type="text"
            value={draft.tagline || ''}
            onChange={(e) => onChangeField('tagline', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-counter-url"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Public Counter Website URL
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="input-counter-url"
              type="url"
              value={draft.websiteUrl || ''}
              onChange={(e) => onChangeField('websiteUrl', e.target.value)}
              className="flex-1 min-w-0 rounded border border-border-architectural bg-stone-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:bg-card-surface"
            />
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1 px-3 py-2 rounded border border-border-architectural bg-card-surface font-label text-label-sm font-semibold text-ink-charcoal hover:bg-stone-surface cursor-pointer shrink-0 transition-colors"
            >
              {urlCopied ? (
                <Check size={13} className="text-primary" aria-hidden="true" />
              ) : (
                <Copy size={13} className="text-muted-slate" aria-hidden="true" />
              )}
              <span>{urlCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="input-about"
          className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
        >
          Short About Summary
        </label>
        <textarea
          id="input-about"
          rows={2}
          value={draft.description || ''}
          onChange={(e) => onChangeField('description', e.target.value)}
          className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal leading-relaxed focus:outline-none focus:border-primary focus:shadow-focus"
        />
      </div>

      {/* Logo Uploader Previews */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-forest-pine flex items-center justify-center shrink-0 overflow-hidden">
              {draft.logoUrl && draft.logoUrl.startsWith('data:') ? (
                <img src={draft.logoUrl} alt="Custom square logo" className="w-full h-full object-cover" />
              ) : (
                <svg width="24" height="24" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                  <rect x="0.5" y="0.5" width="33" height="33" rx="8" fill="#0F766E" stroke="#E6F4F1" />
                  <path d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z" fill="#FAF9F6" />
                </svg>
              )}
            </div>
            <div className="min-w-0">
              <span className="font-label text-label-sm font-semibold text-ink-charcoal block truncate">
                Square Mark
              </span>
              <span className="font-body text-[11px] text-muted-slate tabular-nums block">
                512×512 SVG / PNG
              </span>
            </div>
          </div>

          <input
            ref={squareLogoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              readImageAsDataUrl(file, (dataUrl, fileName) => {
                onChangeField('logoUrl', dataUrl);
                toast.success(`Square Mark updated (${fileName})`);
              });
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => squareLogoInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-architectural bg-card-surface font-label text-label-sm font-semibold text-ink-charcoal hover:bg-page-canvas cursor-pointer shrink-0 transition-colors"
          >
            <Upload size={12} aria-hidden="true" />
            <span>Replace</span>
          </button>
        </div>

        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="px-2.5 py-1.5 rounded bg-card-surface border border-border-architectural flex items-center gap-1.5 shrink-0 max-w-[120px] overflow-hidden">
              {draft.wordmarkUrl && draft.wordmarkUrl.startsWith('data:') ? (
                <img
                  src={draft.wordmarkUrl}
                  alt="Custom wordmark"
                  className="h-5 w-auto object-contain"
                />
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block shrink-0" aria-hidden="true" />
                  <span className="font-display text-label-md font-bold text-ink-charcoal truncate">
                    Medora
                  </span>
                </>
              )}
            </div>
            <div className="min-w-0">
              <span className="font-label text-label-sm font-semibold text-ink-charcoal block truncate">
                Horizontal Wordmark
              </span>
              <span className="font-body text-[11px] text-muted-slate tabular-nums block">
                1200×320 PNG
              </span>
            </div>
          </div>

          <input
            ref={wordmarkInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              readImageAsDataUrl(file, (dataUrl, fileName) => {
                onChangeField('wordmarkUrl', dataUrl);
                toast.success(`Wordmark updated (${fileName})`);
              });
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => wordmarkInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-architectural bg-card-surface font-label text-label-sm font-semibold text-ink-charcoal hover:bg-page-canvas cursor-pointer shrink-0 transition-colors"
          >
            <Upload size={12} aria-hidden="true" />
            <span>Replace</span>
          </button>
        </div>
      </div>

      {/* Storefront Photo Gallery Uploader (4 Slots) */}
      <div id="store-photos">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-label text-label-sm font-semibold text-ink-charcoal">
            Shop Photographs Gallery (4 Slots)
          </span>
          <span className="font-body text-[11px] text-muted-slate">
            Slot 1 displays as Storefront hero cover
          </span>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            const slotNum = activeSlotRef.current;
            readImageAsDataUrl(file, (dataUrl, fileName) => {
              onUpdatePhotoSlot(slotNum, dataUrl);
              toast.success(`Slot ${slotNum} photograph updated (${fileName})`);
            });
            e.target.value = '';
          }}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {photos.map((photo) => (
            <div
              key={photo.slot}
              className="border border-border-architectural rounded-lg overflow-hidden bg-stone-surface flex flex-col"
            >
              <div className="h-24 bg-page-canvas overflow-hidden">
                <img
                  src={photo.url}
                  onError={(e) => {
                    e.currentTarget.src = '/images/storefront-exterior.png';
                  }}
                  alt={photo.label}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2.5 py-1.5 flex items-center justify-between gap-1 bg-stone-surface">
                <span className="font-label text-[11px] font-medium text-ink-charcoal truncate">
                  {photo.shortLabel}
                </span>
                <button
                  type="button"
                  onClick={() => triggerPhotoUpload(photo.slot)}
                  className="font-label text-[11px] font-semibold text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
