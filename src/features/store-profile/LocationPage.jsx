import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Accessibility, CircleParking, MapPin, Phone, Snowflake } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { storeService } from '../../services';
import { CardReveal, CropTextReveal, PageTransition } from '../../shared/animations';
import StoreMapSection from './components/StoreMapSection';
import TransportGridSection from './components/TransportGridSection';
import HoursAndStorefrontSection, { formatTime12h } from './components/HoursAndStorefrontSection';

export default function LocationPage() {
  const { branches, activeBranch } = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () => ({
    branches: storeService.listBranches(),
    activeBranch: storeService.getActiveBranch()
  }));

  const [selectedBranchId, setSelectedBranchId] = useState(null);

  const branch =
    (selectedBranchId && branches.find((b) => b.branchId === selectedBranchId)) ||
    activeBranch ||
    branches[0] ||
    null;

  const isOpen = branch?.isOpenPublic !== false;
  const phone = branch?.phone || '+91 11 4082 9100';
  const telHref = `tel:${phone.replace(/\s+/g, '')}`;

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayHours = (branch?.hours || []).find(
    (row) => row.day?.toLowerCase() === todayName.toLowerCase()
  );
  const closeLabel =
    todayHours && !todayHours.closed ? `Closes ${formatTime12h(todayHours.close)}` : 'Opens 8:00 AM';

  return (
    <PageTransition>
      <div>
        {/* Breadcrumb Strip */}
        <div className="bg-stone-surface border-b border-border-architectural">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">Store Location</span>
            </nav>
          </div>
        </div>

        {/* Page Hero */}
        <section
          id="store-hero"
          className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pt-8 sm:pt-12 pb-6 sm:pb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-[720px] min-w-0">
              {/* Live Status & Accessibility Pills */}
              <CardReveal immediate y={20} duration={1.1}>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-label text-label-sm font-medium tabular-nums ${
                      isOpen
                        ? 'bg-primary-tint text-on-primary-tint border border-primary/20'
                        : 'bg-terracotta-tint text-on-terracotta-tint border border-accent-terracotta/30'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full inline-block shrink-0 ${
                        isOpen ? 'bg-primary animate-pulse' : 'bg-accent-terracotta-strong'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{isOpen ? `Open Now · ${closeLabel}` : 'Counter Currently Paused'}</span>
                  </span>

                  {branch?.amenities?.patientParking !== false && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cerulean-tint text-on-cerulean-tint font-label text-label-sm font-medium">
                      <CircleParking size={14} className="text-cerulean-blue shrink-0" aria-hidden="true" />
                      <span>Free Customer Parking</span>
                    </span>
                  )}

                  {branch?.amenities?.wheelchairAccessible !== false && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-surface border border-border-architectural text-ink-charcoal font-label text-label-sm font-medium">
                      <Accessibility size={14} className="text-ink-charcoal shrink-0" aria-hidden="true" />
                      <span>Wheelchair Accessible</span>
                    </span>
                  )}

                  {branch?.amenities?.coldChainPickup && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card-surface border border-border-architectural text-ink-charcoal font-label text-label-sm font-medium">
                      <Snowflake size={14} className="text-primary shrink-0" aria-hidden="true" />
                      <span>2°C–8°C Cold-Chain</span>
                    </span>
                  )}
                </div>
              </CardReveal>

              <CropTextReveal
                as="h1"
                immediate
                delay={0.08}
                text="Visit Our Storefront in New Delhi"
                accentPhrase="New Delhi"
                accentClassName="text-primary"
                className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] leading-[1.18] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words"
              />

              <CropTextReveal
                as="p"
                variant="paragraph"
                immediate
                delay={0.2}
                text={`Ground-floor licensed apothecary in ${branch?.shortName || 'Greater Kailash Part II'} with dedicated cold-chain pickup and private pharmacist consultation.`}
                className="font-body text-[15px] sm:text-body-lg text-muted-slate mt-3 leading-relaxed max-w-[64ch]"
              />
            </div>

            <CardReveal immediate delay={0.22} y={24} duration={1.3} className="self-start lg:self-auto shrink-0">
              <a
                href={telHref}
                className="cb-bento-card inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-card-surface border border-border-architectural hover:border-primary/45 font-label text-label-lg text-ink-charcoal hover:bg-stone-surface"
              >
                <Phone size={18} className="text-primary shrink-0" aria-hidden="true" />
                <span className="tabular-nums">Counter: {phone}</span>
              </a>
            </CardReveal>
          </div>

          {/* Live Multi-Branch Switcher (Synced with store.service) */}
          {branches.length > 1 && (
            <div
              role="tablist"
              aria-label="Medora Apothecary New Delhi Branches"
              className="mt-6 pt-5 border-t border-border-architectural flex flex-wrap items-center gap-2"
            >
              <span className="font-label text-label-sm text-muted-slate mr-1 inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-primary shrink-0" aria-hidden="true" />
                <span>Branches:</span>
              </span>
              {branches.map((item) => {
                const isSelected = item.branchId === branch?.branchId;
                return (
                  <button
                    key={item.branchId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedBranchId(item.branchId)}
                    className={`adm-press px-3.5 py-1.5 rounded-full font-label text-label-sm font-semibold border cursor-pointer ${
                      isSelected
                        ? 'bg-forest-pine text-on-forest-pine border-forest-pine'
                        : 'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface hover:border-primary/40'
                    }`}
                  >
                    {item.shortName || item.name}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 1. Interactive Map Container + Floating Deep Forest Pine Address Card */}
        <StoreMapSection branch={branch} />

        {/* 2. How to Reach Us (3-Column Transport / Metro / Parking Grid) */}
        <TransportGridSection branch={branch} />

        {/* 3. Weekly Operating Hours (Today Highlighted) + Storefront Exterior Photo Card */}
        <HoursAndStorefrontSection branch={branch} />
      </div>
    </PageTransition>
  );
}
