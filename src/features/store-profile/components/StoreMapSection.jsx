import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bus,
  Check,
  Copy,
  Cross,
  Hospital,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  TrainFront
} from 'lucide-react';
import { MagneticButton } from '../../../shared/animations';

const BRANCH_MAP_META = {
  branch_gk2: {
    shortTitle: 'Medora Apothecary, GK-II',
    roadLabel: 'M-Block Central Market Road',
    parkLabel: 'Central Park Green',
    pins: [
      {
        id: 'metro',
        kind: 'metro',
        label: 'GK Metro Gate 2 (4 min)',
        detail: 'Exit Gate 2 (Magenta Line), walk 320m straight past Central Park to M-14.',
        positionClass: 'top-[14%] sm:left-[6%] lg:left-[456px]'
      },
      {
        id: 'hospital',
        kind: 'hospital',
        label: 'Fortis La Femme (600m)',
        detail: '600m east along M-Block Main Road, 3 minutes by car or e-rickshaw.',
        positionClass: 'top-[18%] right-[6%]'
      },
      {
        id: 'bus',
        kind: 'bus',
        label: 'Central Market Bus Stop',
        detail: '50m east of storefront with step-free sidewalk and cab drop-off lane.',
        positionClass: 'bottom-[14%] right-[8%]'
      }
    ]
  },
  branch_southex: {
    shortTitle: 'Medora Apothecary, South Ex I',
    roadLabel: 'Block C Market Road, Ring Road',
    parkLabel: 'South Ex Community Park',
    pins: [
      {
        id: 'metro',
        kind: 'metro',
        label: 'AIIMS Metro Gate 2 (2 min)',
        detail: 'Yellow Line Gate 2, cross via pedestrian subway toward Block C Market.',
        positionClass: 'top-[14%] sm:left-[6%] lg:left-[456px]'
      },
      {
        id: 'hospital',
        kind: 'hospital',
        label: 'AIIMS New Delhi (350m)',
        detail: '350m across Ring Road, dedicated counter for outpatient prescriptions.',
        positionClass: 'top-[18%] right-[6%]'
      },
      {
        id: 'bus',
        kind: 'bus',
        label: 'South Ex Bus Stop',
        detail: '40m walk to Shop 14 Ground Floor with accessible entry ramp.',
        positionClass: 'bottom-[14%] right-[8%]'
      }
    ]
  },
  branch_saket: {
    shortTitle: 'Medora Apothecary, Saket',
    roadLabel: 'Press Enclave Marg, District Centre',
    parkLabel: 'Saket District Green',
    pins: [
      {
        id: 'metro',
        kind: 'metro',
        label: 'Malviya Nagar Metro (6 min)',
        detail: 'Yellow Line Exit Gate 3, short 5-minute auto ride to District Centre G-08.',
        positionClass: 'top-[14%] sm:left-[6%] lg:left-[456px]'
      },
      {
        id: 'hospital',
        kind: 'hospital',
        label: 'Max Super Speciality (200m)',
        detail: '200m walk from Max Hospital main gate for discharge and cold-chain Rx.',
        positionClass: 'top-[18%] right-[6%]'
      },
      {
        id: 'bus',
        kind: 'bus',
        label: 'Saket Court Bus Stop',
        detail: '75m from District Centre entrance with basement customer parking.',
        positionClass: 'bottom-[14%] right-[8%]'
      }
    ]
  }
};

function formatCoordsDisplay(branch) {
  if (branch?.coords?.lat && branch?.coords?.lng) {
    return `${Number(branch.coords.lat).toFixed(4)}° N, ${Number(branch.coords.lng).toFixed(4)}° E`;
  }
  return branch?.coords?.display || '28.5342° N, 77.2428° E';
}

function PinIcon({ kind, selected }) {
  const colorClass = selected
    ? 'text-primary-tint'
    : kind === 'metro'
    ? 'text-cerulean-blue'
    : kind === 'hospital'
    ? 'text-primary'
    : 'text-amber-turmeric';

  if (kind === 'metro') {
    return <TrainFront size={14} className={`${colorClass} shrink-0`} aria-hidden="true" />;
  }
  if (kind === 'hospital') {
    return <Hospital size={14} className={`${colorClass} shrink-0`} aria-hidden="true" />;
  }
  return <Bus size={14} className={`${colorClass} shrink-0`} aria-hidden="true" />;
}

export default function StoreMapSection({ branch }) {
  const [addressCopied, setAddressCopied] = useState(false);
  const [coordsCopied, setCoordsCopied] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedPinId, setSelectedPinId] = useState('store');

  useEffect(() => {
    setSelectedPinId('store');
    setZoomLevel(1);
  }, [branch?.branchId]);

  const mapMeta = BRANCH_MAP_META[branch?.branchId] || {
    shortTitle: branch?.shortName ? `Medora Apothecary, ${branch.shortName}` : 'Medora Apothecary, GK-II',
    roadLabel: 'Central Market Main Road',
    parkLabel: 'Neighbourhood Park Green',
    pins: BRANCH_MAP_META.branch_gk2.pins
  };

  const fullAddress = `${branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'}, ${
    branch?.cityStatePin || 'New Delhi, Delhi 110048'
  }, India`;
  const coordsText = formatCoordsDisplay(branch);
  const mapUrl = branch?.mapUrl || 'https://maps.google.com/?q=28.5342,77.2428';

  const activePin = mapMeta.pins.find((p) => p.id === selectedPinId);
  const activeHintText = activePin
    ? `${activePin.label}: ${activePin.detail}`
    : `${mapMeta.shortTitle}: ${branch?.landmark || 'Ground-floor licensed counter near Central Market.'}`;

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullAddress);
      }
    } catch {
      // Clipboard fallback still confirms to user in demo mode
    }
    setAddressCopied(true);
    toast.success('Store address copied to clipboard');
    setTimeout(() => setAddressCopied(false), 2500);
  };

  const handleCopyCoords = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(coordsText);
      }
    } catch {
      // Clipboard fallback still confirms cleanly
    }
    setCoordsCopied(true);
    toast.success(`Copied GPS: ${coordsText}`);
    setTimeout(() => setCoordsCopied(false), 2200);
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(1, Number((z - 0.15).toFixed(2))));
  const handleResetView = () => {
    setZoomLevel(1);
    setSelectedPinId('store');
  };

  return (
    <section
      aria-label="Interactive Store Location Map"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-10 lg:pb-12"
    >
      <div className="relative bg-card-surface border border-border-architectural rounded-xl overflow-hidden flex flex-col lg:block">
        {/* Styled Light Architectural Street Map Canvas */}
        <div className="w-full h-[340px] sm:h-[400px] lg:h-[490px] 2xl:h-[520px] bg-stone-surface relative overflow-hidden">
          <div
            className="w-full h-full transition-transform duration-300 ease-out origin-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <svg
              className="w-full h-full object-cover"
              viewBox="0 0 1320 490"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={`Architectural street map of ${mapMeta.shortTitle} in New Delhi`}
            >
              {/* Base architectural map blocks */}
              <rect width="1320" height="490" fill="#F1EFEA" />
              <rect x="60" y="38" width="240" height="142" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />
              <rect x="340" y="38" width="300" height="142" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />
              <rect x="680" y="38" width="260" height="142" rx="8" fill="#E6F4F1" stroke="#E4E2DC" />
              <rect x="980" y="38" width="280" height="142" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />

              <rect x="60" y="222" width="240" height="208" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />
              <rect x="340" y="222" width="300" height="208" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />
              <rect x="680" y="222" width="260" height="208" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />
              <rect x="980" y="222" width="280" height="208" rx="8" fill="#FAF9F6" stroke="#E4E2DC" />

              {/* Subtle grid lanes */}
              <path d="M180 38 V180 M490 222 V430 M1120 222 V430" stroke="#E4E2DC" strokeWidth="1" strokeDasharray="4 4" />

              {/* Main Roads */}
              <path d="M0 201 H1320" stroke="#FFFFFF" strokeWidth="26" />
              <path d="M0 201 H1320" stroke="#E4E2DC" strokeWidth="1" />
              <path d="M320 0 V490" stroke="#FFFFFF" strokeWidth="20" />
              <path d="M660 0 V490" stroke="#FFFFFF" strokeWidth="20" />
              <path d="M960 0 V490" stroke="#FFFFFF" strokeWidth="18" />

              {/* Dashed Cerulean Walking Route from Metro to Store */}
              <path
                d="M520 112 L660 112 L660 201 L830 201 L830 278"
                stroke="#0284C7"
                strokeWidth="4"
                strokeDasharray="8 6"
                strokeLinecap="round"
              />
              <circle cx="520" cy="112" r="5" fill="#0284C7" />
              <circle cx="830" cy="278" r="6" fill="#C93D22" />

              {/* Road & Park Labels */}
              <text
                x="690"
                y="205"
                fill="#52605C"
                fontFamily="Geist, system-ui, sans-serif"
                fontSize="12"
                fontWeight="500"
              >
                {mapMeta.roadLabel}
              </text>
              <text
                x="742"
                y="116"
                fill="#0F766E"
                fontFamily="Geist, system-ui, sans-serif"
                fontSize="12"
                fontWeight="600"
              >
                {mapMeta.parkLabel}
              </text>
            </svg>

            {/* Interactive Landmark Pins */}
            {mapMeta.pins.map((pin) => {
              const isSelected = selectedPinId === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedPinId(pin.id)}
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer absolute ${
                    pin.positionClass
                  } ${
                    isSelected
                      ? 'bg-forest-pine text-on-forest-pine border-forest-pine'
                      : 'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface'
                  }`}
                >
                  <PinIcon kind={pin.kind} selected={isSelected} />
                  <span className="whitespace-nowrap">{pin.label}</span>
                </button>
              );
            })}

            {/* Custom Medora Store Pin */}
            <button
              type="button"
              onClick={() => setSelectedPinId('store')}
              aria-label={`Select ${mapMeta.shortTitle} storefront pin`}
              className="absolute top-[55%] left-1/2 lg:left-[66%] xl:left-[63%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer group"
            >
              <span className="px-4 py-1.5 rounded-full bg-accent-terracotta-strong group-hover:bg-accent-terracotta-hover text-on-accent-terracotta border-2 border-card-surface font-label text-label-md font-semibold flex items-center gap-1.5 shadow-popover transition-colors">
                <Cross size={14} aria-hidden="true" />
                <span className="whitespace-nowrap">Medora Apothecary</span>
              </span>
              <span
                className="w-3 h-3 rotate-45 bg-accent-terracotta-strong -mt-1.5 border-r-2 border-b-2 border-card-surface block"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Interactive Map Controls (Bottom Right, Opaque) */}
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in map"
              disabled={zoomLevel >= 1.3}
              className="w-9 h-9 rounded-lg bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface disabled:opacity-45 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out map"
              disabled={zoomLevel <= 1}
              className="w-9 h-9 rounded-lg bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface disabled:opacity-45 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset map view"
              className="w-9 h-9 rounded-lg bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          </div>

          {/* Active Pin Context Strip (Bottom Center-Right on Desktop, Top on Mobile) */}
          <div className="absolute top-3 left-3 right-3 sm:top-auto sm:bottom-4 sm:left-4 lg:left-[448px] sm:right-[140px] z-10 pointer-events-none">
            <div className="inline-flex items-start sm:items-center gap-2 max-w-full px-3 py-2 rounded-lg bg-card-surface border border-border-architectural text-ink-charcoal pointer-events-auto">
              <MapPin size={14} className="text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-ink-charcoal leading-snug line-clamp-2 sm:truncate">
                {activeHintText}
              </span>
            </div>
          </div>
        </div>

        {/* Overlapping Opaque Floating Deep Forest Pine Address Card (#0B2E26) */}
        <div className="lg:absolute lg:top-7 lg:left-7 lg:w-[404px] xl:w-[416px] z-20 bg-forest-pine text-on-forest-pine rounded-none lg:rounded-xl p-5 sm:p-6 lg:p-7 border-t lg:border border-primary/40 flex flex-col gap-4 sm:gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold">
              {branch?.isPrimary ? 'Flagship Retail Store' : 'Licensed Retail Branch'}
            </span>
            <span className="font-label text-label-sm text-primary-tint tabular-nums">
              Est. {branch?.establishedYear || 2011}
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-[22px] sm:text-headline-md text-on-forest-pine leading-snug">
              {mapMeta.shortTitle}
            </h2>
            <p className="font-body text-body-md text-primary-tint mt-1.5 leading-relaxed">
              {branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'},
              <br />
              {branch?.cityStatePin || 'New Delhi, Delhi 110048'}, India
            </p>
          </div>

          {/* Opaque GPS Coordinates Strip */}
          <div className="bg-forest-pine-hover border border-primary/40 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
              <span className="font-label text-label-sm text-primary-tint shrink-0">
                GPS Coordinates
              </span>
              <span className="font-label text-label-md text-on-forest-pine font-semibold tabular-nums truncate">
                {coordsText}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCoords}
              aria-label="Copy GPS coordinates"
              className="w-8 h-8 rounded bg-forest-pine border border-primary/40 hover:bg-primary text-primary-tint hover:text-on-primary inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              {coordsCopied ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Primary Actions: Google Maps Directions + Copy Address */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-0.5">
            <MagneticButton
              as="a"
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-md font-semibold transition-colors duration-state-change text-center"
            >
              <Navigation size={15} className="shrink-0" aria-hidden="true" />
              <span>Get Google Maps Directions</span>
            </MagneticButton>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md font-semibold transition-colors duration-state-change cursor-pointer border-0 shrink-0"
            >
              {addressCopied ? (
                <Check size={15} className="shrink-0" aria-hidden="true" />
              ) : (
                <Copy size={15} className="shrink-0" aria-hidden="true" />
              )}
              <span>{addressCopied ? 'Copied Address' : 'Copy Address'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
