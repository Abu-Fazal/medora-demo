import { Link } from 'react-router-dom';
import {
  Accessibility,
  CircleParking,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Snowflake
} from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../../core/config/routes';
import { formatTime12h } from '../HoursAndStorefrontSection';

export default function LiveStorePreviewCard({ draft, isDirty }) {
  const isOpen = draft.isOpenPublic !== false;
  const coverPhoto = draft.photos?.[0]?.url || '/images/storefront-exterior.png';

  const monRow = (draft.hours || []).find((h) => h.day === 'Monday');
  const sunRow = (draft.hours || []).find((h) => h.day === 'Sunday');

  const monSatSummary = monRow
    ? monRow.closed
      ? 'Closed'
      : `${formatTime12h(monRow.open)} – ${formatTime12h(monRow.close)}`
    : '8:00 AM – 11:00 PM';

  const sunSummary = sunRow
    ? sunRow.closed
      ? 'Closed'
      : `${formatTime12h(sunRow.open)} – ${formatTime12h(sunRow.close)}`
    : '9:00 AM – 10:00 PM';

  const closeTimeLabel = monRow && !monRow.closed ? formatTime12h(monRow.close) : '11:00 PM';

  return (
    <aside
      aria-label="Live Public Store Card Preview"
      data-lenis-prevent
      className="lg:col-span-5 lg:sticky lg:top-[84px] lg:self-start lg:max-h-[calc(100vh-100px)] lg:overflow-y-auto min-w-0 bg-card-surface border border-border-architectural rounded-lg p-4 sm:p-5 flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-2 pb-4 border-b border-border-architectural">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-headline-sm text-ink-charcoal">Live Public Preview</h2>
            {isDirty && (
              <span className="px-2 py-0.5 rounded-full bg-amber-tint text-on-amber-tint font-label text-[11px] font-semibold">
                Unsaved
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Rendered live as seen on /location
          </p>
        </div>

        <Link
          to={PUBLIC_ROUTES.LOCATION}
          className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline shrink-0"
        >
          <span>Open Page</span>
          <ExternalLink size={13} aria-hidden="true" />
        </Link>
      </div>

      {/* Mini Public Storefront Card */}
      <div className="bg-page-canvas border border-border-architectural rounded-lg overflow-hidden">
        <div className="relative h-36 sm:h-40 bg-stone-surface">
          <img
            src={coverPhoto}
            onError={(e) => {
              e.currentTarget.src = '/images/storefront-exterior.png';
            }}
            alt={`${draft.name || 'Medora Apothecary'} storefront preview`}
            className="w-full h-full object-cover"
          />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={`px-2.5 py-1 rounded-full font-label text-label-sm font-semibold inline-flex items-center gap-1.5 tabular-nums ${
                isOpen
                  ? 'bg-primary-tint text-on-primary-tint'
                  : 'bg-terracotta-tint text-on-terracotta-tint'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full inline-block ${
                  isOpen ? 'bg-primary' : 'bg-accent-terracotta-strong'
                }`}
                aria-hidden="true"
              />
              <span>{isOpen ? `Open Now · Closes ${closeTimeLabel}` : 'Counter Paused'}</span>
            </span>
          </div>

          <div className="absolute bottom-3 left-3">
            <span className="px-2.5 py-1 rounded bg-forest-pine text-on-forest-pine font-label text-label-sm font-medium tabular-nums">
              {draft.licenceNo || 'DL-ND/20/2026/048192'}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-3.5">
          <div>
            <h3 className="font-display text-headline-sm text-ink-charcoal leading-snug">
              {draft.name || 'Medora Apothecary & Retail Pharmacy'}
            </h3>
            <p className="font-body text-body-sm text-muted-slate mt-0.5">
              {draft.tagline || 'Trusted Neighborhood Clinical Pharmacy'}
            </p>
          </div>

          <div className="bg-card-surface border border-border-architectural rounded p-3 flex flex-col gap-2.5 text-body-sm">
            <div className="flex items-start gap-2">
              <MapPin size={15} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <span className="font-body text-body-sm text-ink-charcoal block leading-snug">
                  {draft.address || 'M-14, Ground Floor, Greater Kailash Part II'}
                </span>
                <span className="font-body text-body-sm text-muted-slate tabular-nums">
                  {draft.cityStatePin || 'New Delhi, Delhi 110048'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-border-architectural">
              <Phone size={14} className="text-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm font-semibold text-ink-charcoal tabular-nums">
                {draft.phone || '+91 11 4082 9100'}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-border-architectural">
              <MessageCircle size={14} className="text-primary shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-muted-slate">WhatsApp Rx:</span>
              <span className="font-label text-label-sm font-semibold text-ink-charcoal tabular-nums">
                {draft.whatsapp || '+91 98110 42910'}
              </span>
            </div>
          </div>

          {/* Live Amenity Pills */}
          <div className="flex flex-wrap gap-1.5">
            {draft.amenities?.patientParking !== false && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-medium inline-flex items-center gap-1">
                <CircleParking size={12} aria-hidden="true" />
                <span>Patient Parking</span>
              </span>
            )}
            {draft.amenities?.wheelchairAccessible !== false && (
              <span className="px-2.5 py-0.5 rounded-full bg-cerulean-tint text-on-cerulean-tint font-label text-label-sm font-medium inline-flex items-center gap-1">
                <Accessibility size={12} aria-hidden="true" />
                <span>Wheelchair Ramp</span>
              </span>
            )}
            {draft.amenities?.coldChainPickup && (
              <span className="px-2.5 py-0.5 rounded-full bg-stone-surface border border-border-architectural text-ink-charcoal font-label text-label-sm font-medium inline-flex items-center gap-1">
                <Snowflake size={12} className="text-primary" aria-hidden="true" />
                <span>Cold-Chain</span>
              </span>
            )}
          </div>

          {/* Hours Summary Box */}
          <div className="bg-stone-surface border border-border-architectural rounded p-3 flex flex-col gap-1.5 font-body text-body-sm tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm font-semibold text-ink-charcoal">
                Mon–Sat Hours
              </span>
              <span className="text-muted-slate">{monSatSummary}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm font-semibold text-ink-charcoal">
                Sunday Hours
              </span>
              <span className="text-muted-slate">{sunSummary}</span>
            </div>
            {Array.isArray(draft.weeklyHolidays) && draft.weeklyHolidays.length > 0 && (
              <div className="pt-1.5 mt-1 border-t border-border-architectural text-[12px] text-muted-slate">
                Holidays: <strong className="text-ink-charcoal">{draft.weeklyHolidays.join(', ')}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
