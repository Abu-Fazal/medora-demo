import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Home, MapPin, Phone, Pill, Search, X } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService, storeService } from '../../services';
import {
  CardReveal,
  CropTextReveal,
  CubertoButton,
  PageTransition,
  ScrollStaggerGroup
} from '../../shared/animations';
import Capsule404Graphic from './components/Capsule404Graphic';

const PUBLIC_PAGE_DIRECTORY = [
  { label: 'Home Page', keywords: 'home main apothecary start', to: PUBLIC_ROUTES.HOME },
  { label: 'Medicines & Live Stock', keywords: 'medicines stock catalog tablets drugs', to: PUBLIC_ROUTES.MEDICINES },
  { label: 'About Medora', keywords: 'about story history timeline quality', to: PUBLIC_ROUTES.ABOUT },
  { label: 'Drug Licences (Form 20/21)', keywords: 'licence license form 20 21 gst cold chain', to: PUBLIC_ROUTES.LICENCES },
  { label: 'Pharmacist Details & Roster', keywords: 'pharmacist verma doctor consultation roster', to: PUBLIC_ROUTES.PHARMACIST },
  { label: 'Contact Pharmacy Desk', keywords: 'contact whatsapp phone email rx upload inquiry', to: PUBLIC_ROUTES.CONTACT },
  { label: 'Store Location & Hours', keywords: 'location map directions address gk2 parking hours', to: PUBLIC_ROUTES.LOCATION },
  { label: 'Privacy Policy', keywords: 'privacy data policy grievance dpdp', to: PUBLIC_ROUTES.PRIVACY_POLICY },
  { label: 'Terms & Conditions', keywords: 'terms conditions return policy refund cold chain', to: PUBLIC_ROUTES.TERMS }
];

export default function NotFoundPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  const trimmed = query.trim();

  const suggestions = useMemo(() => {
    if (!trimmed) return { pages: [], medicines: [] };
    const lower = trimmed.toLowerCase();

    const pages = PUBLIC_PAGE_DIRECTORY.filter(
      (item) => item.label.toLowerCase().includes(lower) || item.keywords.includes(lower)
    ).slice(0, 3);

    const medicines = medicineService
      .searchAndFilter({ query: trimmed, publicOnly: true })
      .slice(0, 4);

    return { pages, medicines };
  }, [trimmed]);

  const hasDropdown =
    focused && trimmed.length > 0 && (suggestions.pages.length > 0 || suggestions.medicines.length > 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmed) {
      navigate(PUBLIC_ROUTES.MEDICINES);
      return;
    }

    if (suggestions.medicines.length === 0 && suggestions.pages.length === 1) {
      navigate(suggestions.pages[0].to);
      return;
    }

    navigate(`${PUBLIC_ROUTES.MEDICINES}?q=${encodeURIComponent(trimmed)}`);
  };

  const phone = branch?.phone || '+91 11 4082 9100';
  const locationHint =
    branch?.branchId === 'branch_southex'
      ? 'South Ex I map & hours'
      : branch?.branchId === 'branch_saket'
      ? 'Saket map & hours'
      : 'GK-II map & hours';

  return (
    <PageTransition>
      <div className="flex-1 flex items-center py-10 sm:py-16 lg:py-20">
        <section
          aria-labelledby="not-found-heading"
          className="w-full max-w-[1040px] 2xl:max-w-[1160px] min-[2400px]:max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12"
        >
          {/* Centered Asymmetric Editorial 404 Card */}
          <CardReveal immediate y={36} duration={1.4}>
          <div className="bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-8 lg:p-12">
            {/* Top Split: Oversized 404 with Capsule Pill "0" + Editorial Copy */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-7 lg:gap-10 pb-8 border-b border-border-architectural">
              <Capsule404Graphic />

              <div className="max-w-[500px] min-w-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta-tint text-on-terracotta-tint font-label text-label-sm font-semibold tabular-nums mb-3">
                  HTTP 404 · Route Not Found
                </span>

                <div id="not-found-heading">
                  <CropTextReveal
                    as="h1"
                    immediate
                    delay={0.08}
                    text="Looks like this page is out of stock."
                    accentPhrase="out of stock."
                    accentClassName="text-accent-terracotta-strong"
                    className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg font-bold tracking-[-0.025em] leading-[1.18] text-ink-charcoal mb-3 break-words"
                  />
                </div>

                <CropTextReveal
                  as="p"
                  variant="paragraph"
                  immediate
                  delay={0.18}
                  text="The link may have expired, moved, or been typed incorrectly. Search our live medicine catalog or jump back to safety."
                  className="font-body text-[15px] sm:text-body-md text-muted-slate leading-relaxed"
                />
              </div>
            </div>

            {/* Interactive Recovery Search Bar */}
            <div className="py-7 sm:py-8 border-b border-border-architectural">
              <form onSubmit={handleSubmit} className="relative">
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                  <label htmlFor="recovery-search" className="sr-only">
                    Search medicine, salt, or page
                  </label>
                  <div className="relative flex-1 min-w-0">
                    <Search
                      size={18}
                      className="text-muted-slate absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="recovery-search"
                      name="q"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setTimeout(() => setFocused(false), 160)}
                      placeholder="Search medicine, salt, or page..."
                      autoComplete="off"
                      className="w-full rounded-lg border border-border-architectural bg-page-canvas pl-11 pr-10 py-3 font-body text-body-md text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary focus:shadow-focus transition-colors"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Clear search query"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 p-1 cursor-pointer"
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <CubertoButton
                    type="submit"
                    variant="accent"
                    className="px-7 py-3 text-label-lg shrink-0"
                  >
                    Search
                  </CubertoButton>
                </div>

                {/* Live Recovery Suggestions Dropdown (Opaque, Zero Layout Shift) */}
                {hasDropdown && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-card-surface border border-border-architectural rounded-xl shadow-popover overflow-hidden z-30">
                    {suggestions.medicines.length > 0 && (
                      <div className="p-2">
                        <span className="px-2.5 py-1 block font-label text-label-sm text-muted-slate uppercase tracking-wider">
                          Matching Medicines
                        </span>
                        {suggestions.medicines.map((med) => (
                          <button
                            key={med.medicineId}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              navigate(`/medicines/${med.medicineId}`);
                            }}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left bg-transparent border-0 hover:bg-stone-surface cursor-pointer transition-colors"
                          >
                            <div className="min-w-0">
                              <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
                                {med.name}
                              </span>
                              <span className="font-body text-body-sm text-muted-slate block truncate">
                                {med.genericName} · {med.packSize}
                              </span>
                            </div>
                            <span className="font-label text-label-sm font-semibold text-primary tabular-nums shrink-0">
                              ₹{med.mrp}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {suggestions.pages.length > 0 && (
                      <div className="p-2 border-t border-border-architectural first:border-t-0">
                        <span className="px-2.5 py-1 block font-label text-label-sm text-muted-slate uppercase tracking-wider">
                          Pharmacy Pages
                        </span>
                        {suggestions.pages.map((page) => (
                          <button
                            key={page.to}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              navigate(page.to);
                            }}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left bg-transparent border-0 hover:bg-stone-surface cursor-pointer transition-colors"
                          >
                            <span className="inline-flex items-center gap-2 font-label text-label-md font-medium text-ink-charcoal">
                              <FileText size={14} className="text-primary shrink-0" aria-hidden="true" />
                              <span>{page.label}</span>
                            </span>
                            <ArrowRight size={14} className="text-muted-slate shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>

            {/* 4 Quick-Action Recovery Cards */}
            <div className="pt-7 sm:pt-8">
              <span className="font-label text-label-sm text-muted-slate uppercase tracking-wider block mb-4">
                Quick Recovery
              </span>

              <ScrollStaggerGroup
                selector=".recovery-card"
                y={48}
                duration={1.5}
                stagger={0.1}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
              >
                <Link
                  to={PUBLIC_ROUTES.HOME}
                  className="recovery-card cb-bento-card bg-primary-tint border border-border-architectural hover:border-primary rounded-xl p-5 flex flex-col gap-1.5 group"
                >
                  <Home size={20} className="text-primary shrink-0" aria-hidden="true" />
                  <span className="font-display text-headline-sm text-on-primary-tint mt-2 group-hover:text-primary transition-colors">
                    Go to Home
                  </span>
                  <span className="font-body text-body-sm text-ink-charcoal">
                    Return to main apothecary
                  </span>
                </Link>

                <Link
                  to={PUBLIC_ROUTES.MEDICINES}
                  className="recovery-card cb-bento-card bg-cerulean-tint border border-border-architectural hover:border-cerulean-blue rounded-xl p-5 flex flex-col gap-1.5 group"
                >
                  <Pill size={20} className="text-cerulean-blue shrink-0" aria-hidden="true" />
                  <span className="font-display text-headline-sm text-on-cerulean-tint mt-2 group-hover:text-cerulean-strong transition-colors">
                    Browse Medicines
                  </span>
                  <span className="font-body text-body-sm text-ink-charcoal">
                    Live stock &amp; salt catalog
                  </span>
                </Link>

                <Link
                  to={PUBLIC_ROUTES.LOCATION}
                  className="recovery-card cb-bento-card bg-amber-tint border border-border-architectural hover:border-amber-turmeric rounded-xl p-5 flex flex-col gap-1.5 group"
                >
                  <MapPin size={20} className="text-amber-turmeric shrink-0" aria-hidden="true" />
                  <span className="font-display text-headline-sm text-on-amber-tint mt-2">
                    Store Location
                  </span>
                  <span className="font-body text-body-sm text-ink-charcoal">
                    {locationHint}
                  </span>
                </Link>

                <Link
                  to={PUBLIC_ROUTES.CONTACT}
                  className="recovery-card cb-bento-card bg-terracotta-tint border border-border-architectural hover:border-accent-terracotta rounded-xl p-5 flex flex-col gap-1.5 group"
                >
                  <Phone size={20} className="text-accent-terracotta-strong shrink-0" aria-hidden="true" />
                  <span className="font-display text-headline-sm text-on-terracotta-tint mt-2 group-hover:text-accent-terracotta-strong transition-colors">
                    Call Pharmacy Desk
                  </span>
                  <span className="font-body text-body-sm text-ink-charcoal tabular-nums">
                    {phone}
                  </span>
                </Link>
              </ScrollStaggerGroup>
            </div>
          </div>
          </CardReveal>
        </section>
      </div>
    </PageTransition>
  );
}
