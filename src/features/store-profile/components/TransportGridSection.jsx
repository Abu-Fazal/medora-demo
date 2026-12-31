import { useState } from 'react';
import toast from 'react-hot-toast';
import { CarTaxiFront, Check, CircleParking, Copy, TrainFront } from 'lucide-react';
import { CropTextReveal, ScrollStaggerGroup } from '../../../shared/animations';

const TRANSPORT_CONTENT = {
  branch_gk2: {
    metroBadge: '4 min walk',
    metroTitle: 'Nearest Metro Station',
    metroBody:
      'Greater Kailash Metro (Magenta Line). Take Exit Gate 2 toward M-Block Market and walk 320 meters straight past Central Park.',
    cabBadge: '50m drop-off',
    cabPin: 'Medora Apothecary, M-14 GK-II',
    cabBody:
      'DTC Bus Stop (Central Market) is 50 meters east with step-free sidewalk access directly to our ground-floor entrance.',
    parkingBadge: 'Free 30 mins',
    parkingBody:
      'Two reserved 15-minute prescription pickup bays right outside M-14, plus validated basement visitor parking behind Central Market.'
  },
  branch_southex: {
    metroBadge: '2 min walk',
    metroTitle: 'Nearest Metro Station',
    metroBody:
      'AIIMS Metro Station (Yellow Line). Exit via Gate 2 toward South Extension Part I and walk 180 meters into Block C Market.',
    cabBadge: '40m drop-off',
    cabPin: 'Medora Apothecary, Block C South Ex I',
    cabBody:
      'South Extension DTC bus bay sits along Ring Road just 40 meters from our Block C frontage with curb-cut wheelchair access.',
    parkingBadge: 'Free 30 mins',
    parkingBody:
      'Dedicated patient pickup space beside Block C entry and municipal surface parking available behind the market lane.'
  },
  branch_saket: {
    metroBadge: '6 min ride',
    metroTitle: 'Nearest Metro Station',
    metroBody:
      'Malviya Nagar Metro (Yellow Line). Exit Gate 3 and take a direct 5-minute e-rickshaw along Press Enclave Marg to District Centre.',
    cabBadge: '30m drop-off',
    cabPin: 'Medora Apothecary, G-08 Saket District Centre',
    cabBody:
      'Drop off right at the District Centre main porch, 200 meters from Max Super Speciality Hospital main entrance.',
    parkingBadge: 'Basement Bay',
    parkingBody:
      'Covered basement parking inside Saket District Centre with elevator access directly to Ground Floor unit G-08.'
  }
};

export default function TransportGridSection({ branch }) {
  const [pinCopied, setPinCopied] = useState(false);

  const info = TRANSPORT_CONTENT[branch?.branchId] || TRANSPORT_CONTENT.branch_gk2;
  const hasParking = branch?.amenities?.patientParking !== false;

  const handleCopyCabPin = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(info.cabPin);
      }
    } catch {
      // Fallback toast still confirms
    }
    setPinCopied(true);
    toast.success(`Copied cab pin: ${info.cabPin}`);
    setTimeout(() => setPinCopied(false), 2200);
  };

  return (
    <section
      aria-labelledby="transport-heading"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-10 lg:pb-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div id="transport-heading">
          <CropTextReveal
            as="h2"
            text="How to Reach Us"
            accentPhrase="Reach Us"
            accentClassName="text-primary"
            className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg text-ink-charcoal leading-tight"
          />
        </div>
        {branch?.landmark && (
          <p className="font-label text-label-md text-muted-slate">
            Landmark: <span className="text-ink-charcoal font-semibold">{branch.landmark}</span>
          </p>
        )}
      </div>

      <ScrollStaggerGroup
        selector=".transport-card"
        y={52}
        duration={1.55}
        stagger={0.11}
        className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch"
      >
        {/* 1. Nearest Metro Station */}
        <article className="transport-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="w-10 h-10 rounded-lg bg-cerulean-tint flex items-center justify-center shrink-0">
              <TrainFront size={20} className="text-cerulean-blue" aria-hidden="true" />
            </span>
            <span className="px-3 py-1 rounded-full bg-cerulean-tint text-on-cerulean-tint font-label text-label-sm font-semibold tabular-nums">
              {info.metroBadge}
            </span>
          </div>
          <h3 className="font-display text-headline-sm text-ink-charcoal mt-1">
            {info.metroTitle}
          </h3>
          <p className="font-body text-body-sm text-muted-slate leading-relaxed">
            {info.metroBody}
          </p>
        </article>

        {/* 2. Bus & Cab Drop-off Point */}
        <article className="transport-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-3 min-w-0">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded-lg bg-amber-tint flex items-center justify-center shrink-0">
                <CarTaxiFront size={20} className="text-amber-turmeric" aria-hidden="true" />
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold tabular-nums">
                {info.cabBadge}
              </span>
            </div>
            <h3 className="font-display text-headline-sm text-ink-charcoal mt-1">
              Bus &amp; Cab Drop-off Point
            </h3>
            <p className="font-body text-body-sm text-muted-slate leading-relaxed">
              Set cab pin to <strong className="text-ink-charcoal">“{info.cabPin}”</strong>.{' '}
              {info.cabBody}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyCabPin}
            className="self-start inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-primary hover:text-primary-hover bg-transparent border-0 p-0 cursor-pointer transition-colors"
          >
            {pinCopied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            <span>{pinCopied ? 'Cab Pin Copied' : 'Copy Cab Pin Name'}</span>
          </button>
        </article>

        {/* 3. Free Customer Parking */}
        <article className="transport-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="w-10 h-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
              <CircleParking size={20} className="text-primary" aria-hidden="true" />
            </span>
            <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold">
              {hasParking ? info.parkingBadge : 'Street Drop-off'}
            </span>
          </div>
          <h3 className="font-display text-headline-sm text-ink-charcoal mt-1">
            Free Customer Parking
          </h3>
          <p className="font-body text-body-sm text-muted-slate leading-relaxed">
            {hasParking
              ? info.parkingBody
              : 'Quick curbside prescription handover is available right outside our main ground-floor entrance.'}
          </p>
        </article>
      </ScrollStaggerGroup>
    </section>
  );
}
