import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Expand, MessageSquare, Snowflake, Users } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { CardReveal, ClipMediaReveal, CropTextReveal, CubertoButton } from '../../../shared/animations';
import { Modal } from '../../../shared/ui';

const DEFAULT_HOURS = [
  { day: 'Monday', open: '08:00', close: '23:00', closed: false },
  { day: 'Tuesday', open: '08:00', close: '23:00', closed: false },
  { day: 'Wednesday', open: '08:00', close: '23:00', closed: false },
  { day: 'Thursday', open: '08:00', close: '23:00', closed: false },
  { day: 'Friday', open: '08:00', close: '23:00', closed: false },
  { day: 'Saturday', open: '08:00', close: '23:00', closed: false },
  { day: 'Sunday', open: '09:00', close: '22:00', closed: false }
];

const STOREFRONT_COPY = {
  branch_gk2: {
    badge: 'M-14 Ground Floor · GK-II',
    title: 'Spot our green & pine storefront next to Central Market',
    body: 'Look for the deep pine fascia and illuminated Medora cross emblem two doors down from the Central Market corner pharmacy lane.'
  },
  branch_southex: {
    badge: 'Shop 14 Ground Floor · South Ex I',
    title: 'Spot our pine apothecary facade in Block C Market',
    body: 'Located directly on the ground-floor walkway facing AIIMS Metro Gate 2 with step-free patient entry and express refill pickup.'
  },
  branch_saket: {
    badge: 'G-08 Ground Floor · Saket',
    title: 'Find our District Centre counter near Max Hospital',
    body: 'Situated on the ground floor beside the District Centre porch with dedicated cold-chain storage for discharge prescriptions.'
  }
};

export function formatTime12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export default function HoursAndStorefrontSection({ branch }) {
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const hours = Array.isArray(branch?.hours) && branch.hours.length > 0 ? branch.hours : DEFAULT_HOURS;
  const openEveryDay = hours.every((row) => !row.closed);
  const holidays = Array.isArray(branch?.weeklyHolidays) ? branch.weeklyHolidays.filter(Boolean) : [];
  const coldChainFridges = Array.isArray(branch?.coldChainFridges) ? branch.coldChainFridges : [];
  const primaryPhoto =
    branch?.photos?.[0]?.url || '/images/storefront-exterior.png';

  const copy = STOREFRONT_COPY[branch?.branchId] || {
    badge: `${branch?.shortName || 'Ground Floor Counter'}`,
    title: 'Spot our green & pine storefront from the main road',
    body: 'Look for our deep forest pine fascia and verified Medora cross sign with step-free ground-floor counter access.'
  };

  return (
    <section
      aria-label="Weekly Operating Hours and Storefront Photo"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-14 lg:pb-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Weekly Operating Hours Table (7 cols) */}
        <CardReveal y={48} duration={1.5} className="lg:col-span-7 flex min-w-0">
          <div className="w-full bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 pb-4 border-b border-border-architectural mb-4">
                <div>
                  <CropTextReveal
                    as="h2"
                    text="Weekly Operating Hours"
                    accentPhrase="Operating Hours"
                    accentClassName="text-primary"
                    className="font-display text-[24px] sm:text-[30px] lg:text-headline-lg text-ink-charcoal leading-tight"
                  />
                  <p className="font-body text-body-sm text-muted-slate mt-1">
                    Licensed pharmacist on duty during all open hours.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold shrink-0">
                  {openEveryDay ? 'Open 365 Days' : 'Scheduled Weekly Hours'}
                </span>
              </div>

              <div className="divide-y divide-border-architectural" role="list" aria-label="Operating hours by day">
                {hours.map((row) => {
                  const isToday = row.day?.toLowerCase() === todayName.toLowerCase();
                  const rangeText = row.closed
                    ? 'Closed'
                    : `${formatTime12h(row.open)} – ${formatTime12h(row.close)}`;

                  return (
                    <div
                      key={row.day}
                      role="listitem"
                      className={`py-3 px-3 flex flex-wrap items-center justify-between gap-2 transition-colors ${
                        isToday ? 'rounded-lg bg-primary-tint my-1 border border-primary/20' : 'adm-row'
                      }`}
                    >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-label text-label-md ${
                          isToday ? 'text-on-primary-tint font-semibold' : 'text-ink-charcoal font-medium'
                        }`}
                      >
                        {row.day}
                      </span>
                      {isToday && (
                        <span className="px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold text-primary">
                          Today
                        </span>
                      )}
                    </div>

                    <span
                      className={`font-label text-label-md tabular-nums ${
                        row.closed
                          ? 'text-accent-terracotta-strong font-semibold'
                          : isToday
                          ? 'text-on-primary-tint font-semibold'
                          : 'text-muted-slate'
                      }`}
                    >
                      {rangeText}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Cold-Chain & Holiday Footnote Strip */}
          <div className="mt-5 pt-4 border-t border-border-architectural flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 font-label text-label-sm text-ink-charcoal">
              <Snowflake size={15} className="text-cerulean-blue shrink-0" aria-hidden="true" />
              <span>
                2°C–8°C Cold-Chain Counter:{' '}
                <strong className="text-primary tabular-nums">
                  {coldChainFridges.length > 0
                    ? `${coldChainFridges[0].tempC}°C Verified`
                    : 'Active'}
                </strong>
              </span>
            </div>

            {holidays.length > 0 && (
              <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-muted-slate">
                <CalendarDays size={14} className="shrink-0" aria-hidden="true" />
                <span>Holiday Note: {holidays.join(', ')} follow Sunday hours</span>
              </div>
            )}
          </div>
        </div>
        </CardReveal>

        {/* Right: Storefront Photo Card (5 cols) */}
        <CardReveal delay={0.1} y={48} duration={1.5} className="lg:col-span-5 flex min-w-0">
        <article className="cb-bento-card w-full bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl overflow-hidden flex flex-col min-w-0">
          <div className="relative aspect-[16/10] bg-stone-surface border-b border-border-architectural group">
            <ClipMediaReveal
              src={primaryPhoto}
              fallbackSrc="/images/storefront-exterior.png"
              alt={`${branch?.name || 'Medora Apothecary'} green and pine storefront exterior`}
              parallaxSpeed={8}
              className="w-full h-full"
            />

            <span className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3 py-1 rounded-full bg-forest-pine text-on-forest-pine font-label text-label-sm font-medium z-10">
              {copy.badge}
            </span>

            <button
              type="button"
              onClick={() => setPhotoModalOpen(true)}
              aria-label="Inspect full storefront photograph"
              className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-card-surface border border-border-architectural text-ink-charcoal hover:bg-stone-surface inline-flex items-center justify-center z-10 cursor-pointer transition-colors"
            >
              <Expand size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-6 lg:p-7 flex-1 flex flex-col justify-between gap-5">
            <div>
              <h3 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal leading-snug">
                {copy.title}
              </h3>
              <p className="font-body text-body-sm text-muted-slate mt-2 leading-relaxed">
                {copy.body}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-border-architectural">
              <CubertoButton
                as={Link}
                to={PUBLIC_ROUTES.CONTACT}
                variant="accent"
                icon={<MessageSquare size={15} aria-hidden="true" />}
                className="px-4 py-2.5 text-label-md"
              >
                Message Store Desk
              </CubertoButton>

              <Link
                to={PUBLIC_ROUTES.PHARMACIST}
                className="adm-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-stone-surface border border-border-architectural hover:bg-page-canvas hover:border-primary/40 text-ink-charcoal font-label text-label-md font-semibold"
              >
                <Users size={15} className="text-primary" aria-hidden="true" />
                <span>Meet Duty Pharmacists</span>
              </Link>
            </div>
          </div>
        </article>
        </CardReveal>
      </div>

      {/* Full-Resolution Storefront Lightbox Modal */}
      <Modal
        open={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        title={branch?.name || 'Medora Apothecary Storefront'}
        description={copy.badge}
        maxWidth={740}
      >
        <div className="flex flex-col gap-3">
          <div className="rounded-lg overflow-hidden border border-border-architectural bg-stone-surface aspect-[16/10]">
            <img
              src={primaryPhoto}
              onError={(e) => {
                e.currentTarget.src = '/images/storefront-exterior.png';
              }}
              alt={`Exterior storefront of ${branch?.name || 'Medora Apothecary'}`}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="font-body text-body-sm text-muted-slate">
            {branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'},{' '}
            {branch?.cityStatePin || 'New Delhi, Delhi 110048'} ({copy.badge}).
          </p>
        </div>
      </Modal>
    </section>
  );
}
