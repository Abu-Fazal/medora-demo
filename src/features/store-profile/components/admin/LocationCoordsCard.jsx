import { Link } from 'react-router-dom';
import { Accessibility, CircleParking, MapPin, Snowflake } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../../core/config/routes';
import { Toggle } from '../../../../shared/ui';

export default function LocationCoordsCard({
  draft,
  onChangeField,
  onChangeCoords,
  onChangeAmenity
}) {
  const coordsDisplay = draft.coords?.display || '28.5342° N, 77.2428° E';
  const shortBranch = draft.shortName || 'Greater Kailash II';

  return (
    <section
      aria-labelledby="address-heading"
      className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 pb-4 border-b border-border-architectural">
        <div>
          <h2 id="address-heading" className="font-display text-headline-sm text-ink-charcoal">
            3. Location &amp; Coordinates
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Licensed shop address synced with Drug Licence Form 20 &amp; GPS pin
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums shrink-0">
          Synced with Drug Licence
        </span>
      </div>

      <div>
        <label
          htmlFor="input-street"
          className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
        >
          Licensed Shop Address
        </label>
        <input
          id="input-street"
          type="text"
          value={draft.address || ''}
          onChange={(e) => onChangeField('address', e.target.value)}
          className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="input-landmark"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Landmark
          </label>
          <input
            id="input-landmark"
            type="text"
            value={draft.landmark || ''}
            onChange={(e) => onChangeField('landmark', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-city-pin"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            City, State &amp; PIN Code
          </label>
          <input
            id="input-city-pin"
            type="text"
            value={draft.cityStatePin || ''}
            onChange={(e) => onChangeField('cityStatePin', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-coords"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Latitude / Longitude
          </label>
          <input
            id="input-coords"
            type="text"
            value={coordsDisplay}
            onChange={(e) => onChangeCoords(e.target.value)}
            placeholder="28.5342° N, 77.2428° E"
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-maps-url"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Google Maps Location URL
          </label>
          <input
            id="input-maps-url"
            type="url"
            value={draft.mapUrl || ''}
            onChange={(e) => onChangeField('mapUrl', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>
      </div>

      {/* Live Pin Preview Strip */}
      <div className="bg-stone-surface border border-border-architectural rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin size={16} className="text-accent-terracotta-strong shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm text-ink-charcoal tabular-nums truncate">
            Pin Preview: {coordsDisplay} ({shortBranch})
          </span>
        </div>
        <Link
          to={PUBLIC_ROUTES.LOCATION}
          className="font-label text-label-sm font-semibold text-primary hover:underline shrink-0"
        >
          Verify on Map →
        </Link>
      </div>

      {/* Storefront Accessibility & Amenity Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CircleParking size={16} className="text-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm text-ink-charcoal truncate">
              Patient Parking
            </span>
          </div>
          <Toggle
            checked={draft.amenities?.patientParking !== false}
            onChange={(val) => onChangeAmenity('patientParking', val)}
            ariaLabel="Toggle patient parking availability"
          />
        </div>

        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Accessibility size={16} className="text-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm text-ink-charcoal truncate">
              Wheelchair Ramp
            </span>
          </div>
          <Toggle
            checked={draft.amenities?.wheelchairAccessible !== false}
            onChange={(val) => onChangeAmenity('wheelchairAccessible', val)}
            ariaLabel="Toggle wheelchair accessibility"
          />
        </div>

        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Snowflake size={16} className="text-cerulean-blue shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm text-ink-charcoal truncate">
              2°C–8°C Cold-Chain
            </span>
          </div>
          <Toggle
            checked={Boolean(draft.amenities?.coldChainPickup)}
            onChange={(val) => onChangeAmenity('coldChainPickup', val)}
            ariaLabel="Toggle cold-chain pickup availability"
          />
        </div>
      </div>
    </section>
  );
}
