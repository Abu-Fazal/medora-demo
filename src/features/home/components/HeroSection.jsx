import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  PackageCheck,
  Pill,
  Search,
  ShieldCheck,
  Snowflake,
  Stethoscope,
  Truck,
  X
} from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { STOCK_STATUS } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { medicineService } from '../../../services';
import {
  AnimatedCounter,
  CardReveal,
  ClipMediaReveal,
  CropTextReveal,
  CubertoButton
} from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

const QUICK_SEARCH_TAGS = [
  { label: 'Dolo 650', query: 'Dolo 650', tone: 'stone' },
  { label: 'Vitamin D3', query: 'Shelcal', tone: 'stone' },
  { label: 'BP Monitors', query: 'Omron', tone: 'stone' },
  { label: 'Cold Chain', query: 'Insulin', tone: 'cerulean' }
];

const HERO_MICRO_TRUST = [
  { icon: ShieldCheck, label: 'Form 20 & 21 Verified' },
  { icon: CheckCircle2, label: '100% Genuine Batch Seal' },
  { icon: Stethoscope, label: 'Direct M.Pharm Desk' }
];

export default function HeroSection({ copy, branch, primaryPharmacist, activeBanner }) {
  const navigate = useNavigate();
  const searchWrapRef = useRef(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 120);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const suggestions = useMemo(() => {
    if (!debouncedQuery) return [];
    return medicineService
      .searchAndFilter({ query: debouncedQuery, publicOnly: true })
      .slice(0, 5);
  }, [debouncedQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setFeedback('Enter a brand name, salt composition, or category to check live counter stock.');
      return;
    }
    setDropdownOpen(false);
    navigate(`${PUBLIC_ROUTES.MEDICINES}?q=${encodeURIComponent(trimmed)}`);
  };

  const handleQuickTag = (tag) => {
    setQuery(tag.query);
    setDebouncedQuery(tag.query);
    setDropdownOpen(true);
    const matches = medicineService.searchAndFilter({ query: tag.query, publicOnly: true });
    setFeedback(
      matches.length > 0
        ? `Showing ${matches.length} live counter match${matches.length > 1 ? 'es' : ''} for "${tag.label}" in ${branch?.shortName || 'Greater Kailash II'}.`
        : `No instant match for "${tag.label}". Press Search Stock to explore full catalog.`
    );
  };

  const counterImage = activeBanner?.imageUrl || '/images/home-counter.png';
  const pharmacistName = primaryPharmacist
    ? `${primaryPharmacist.name}, ${primaryPharmacist.qualification?.split(' ')[0] || 'M.Pharm'}`
    : 'Dr. R. Verma, M.Pharm';
  const fridgeTemp = branch?.coldChainFridges?.[0]?.tempC ?? 4.1;
  const headingText = copy?.heading || 'Precision medicines, real pharmacists, zero guesswork.';
  const subheadingText =
    copy?.subheading ||
    'Every strip, vial, and cold-chain biologic is batch-tracked from authorized distributors and dispensed by a registered M.Pharm clinician in Greater Kailash, New Delhi.';

  return (
    <section
      id="home"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 sm:py-12 lg:py-16 2xl:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 2xl:gap-12 items-center">
        {/* Left Column (60% -> 7 cols): Editorial Copy + Live Search */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5 sm:gap-6 min-w-0 relative z-20">
          {/* 1. Eyebrow Verification Pill */}
          <CardReveal immediate delay={0} y={20} duration={1.1}>
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-tint border border-primary/25 font-label text-label-sm sm:text-label-md">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <ShieldCheck size={14} className="text-primary shrink-0" aria-hidden="true" />
              <span>
                {copy?.eyebrow ||
                  `Verified Licensed Retail Pharmacy · Est. ${branch?.establishedYear || 2011}`}
              </span>
            </div>
          </CardReveal>

          {/* 2. Cuberto Crop-Cut Heading Reveal (Word-by-word masked rise, expo.out) */}
          <CropTextReveal
            as="h1"
            variant="heading"
            immediate
            delay={0.05}
            text={headingText}
            accentPhrase="zero guesswork."
            accentClassName="text-primary"
            className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[54px] 2xl:text-[60px] min-[2400px]:text-[66px] leading-[1.16] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words"
          />

          {/* 3. Cuberto Crop-Cut Paragraph Reveal */}
          <CropTextReveal
            as="p"
            variant="paragraph"
            immediate
            delay={0.22}
            text={subheadingText}
            className="font-body text-[15px] sm:text-body-lg 2xl:text-[18px] leading-[1.6] text-muted-slate max-w-[60ch]"
          />

          {/* 4. Interactive Live Omnibox Medicine / Salt Search + Popular Pills + Micro Trust */}
          <CardReveal
            immediate
            delay={0.36}
            y={42}
            duration={1.55}
            className="w-full max-w-2xl 2xl:max-w-[720px] flex flex-col gap-3"
          >
            <div ref={searchWrapRef} className="relative">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row sm:items-center bg-card-surface border border-border-architectural hover:border-primary/60 rounded-xl p-2 sm:p-1.5 sm:pl-4 gap-2 focus-within:border-primary focus-within:shadow-focus transition-all duration-300"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0 px-1.5 sm:px-0">
                  <Pill size={18} className="text-primary shrink-0" aria-hidden="true" />
                  <input
                    id="hero-search-input"
                    type="search"
                    value={query}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setDropdownOpen(true);
                      if (feedback) setFeedback('');
                    }}
                    aria-label="Search brand, salt composition, or category"
                    placeholder="Search brand, salt, or category (e.g. Paracetamol, Insulin)..."
                    className="w-full min-w-0 border-0 bg-transparent text-ink-charcoal placeholder:text-muted-slate font-body text-[14px] sm:text-body-md focus:outline-none py-1.5"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search query"
                      onClick={() => {
                        setQuery('');
                        setDebouncedQuery('');
                        setFeedback('');
                      }}
                      className="p-1.5 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 cursor-pointer shrink-0 transition-colors"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <CubertoButton
                  type="submit"
                  variant="accent"
                  icon={<Search size={15} aria-hidden="true" />}
                  className="w-full sm:w-auto shrink-0 px-5 py-2.5 text-label-lg"
                >
                  {copy?.ctaLabel || 'Search Stock'}
                </CubertoButton>
              </form>

              {/* Instant Search Suggestions Dropdown with Product Thumbnails */}
              {dropdownOpen && debouncedQuery.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Live medicine search matches"
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 bg-card-surface border border-border-architectural rounded-xl shadow-popover overflow-hidden"
                  data-lenis-prevent
                >
                  {suggestions.length > 0 ? (
                    <>
                      <div className="divide-y divide-border-architectural">
                        {suggestions.map((med) => (
                          <Link
                            key={med.medicineId}
                            to={`/medicines/${med.medicineId}`}
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 hover:bg-stone-surface transition-colors duration-state-change group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={med.imageUrl || '/images/med-augmentin.png'}
                                alt={med.name}
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  if (
                                    e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png'
                                  ) {
                                    e.currentTarget.src = '/images/med-augmentin.png';
                                  }
                                }}
                                className="w-10 h-10 rounded object-cover border border-border-architectural bg-stone-surface shrink-0 transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display text-[14px] sm:text-[15px] font-semibold text-ink-charcoal group-hover:text-primary transition-colors">
                                    {med.name}
                                  </span>
                                  <Badge variant={med.schedule === 'OTC' ? 'amber' : 'terracotta'}>
                                    {med.schedule === 'OTC' ? 'OTC' : `Rx · Sch ${med.schedule}`}
                                  </Badge>
                                </div>
                                <p className="font-body text-body-sm text-muted-slate mt-0.5 line-clamp-1">
                                  {med.genericName} · {med.packSize}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 sm:gap-3 shrink-0">
                              <span className="font-display text-[14px] sm:text-[15px] font-semibold text-ink-charcoal tabular-nums">
                                {formatINR(med.consumerSellingPrice || med.mrp)}
                              </span>
                              <Badge
                                variant={
                                  med.stockStatus === STOCK_STATUS.IN_STOCK
                                    ? 'primary'
                                    : med.stockStatus === STOCK_STATUS.LOW_STOCK
                                      ? 'amber'
                                      : 'stone'
                                }
                              >
                                {med.stockStatus === STOCK_STATUS.IN_STOCK
                                  ? 'In Stock'
                                  : med.stockStatus === STOCK_STATUS.LOW_STOCK
                                    ? 'Low Stock'
                                    : 'Out of Stock'}
                              </Badge>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <Link
                        to={`${PUBLIC_ROUTES.MEDICINES}?q=${encodeURIComponent(debouncedQuery)}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 bg-stone-surface border-t border-border-architectural font-label text-label-md text-primary hover:underline"
                      >
                        <span>View all matches for &ldquo;{debouncedQuery}&rdquo;</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </>
                  ) : (
                    <div className="px-4 py-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-body text-body-sm text-muted-slate">
                        No exact match for &ldquo;{debouncedQuery}&rdquo;. Ask our counter team for
                        special-order stock.
                      </p>
                      <Link
                        to={`${PUBLIC_ROUTES.CONTACT}#inquiry-form`}
                        className="font-label text-label-md text-primary shrink-0 hover:underline"
                      >
                        Inquire Now
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tactile Quick Search Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="font-label text-label-sm text-muted-slate">Popular:</span>
              {QUICK_SEARCH_TAGS.map((tag) => {
                const isSelected = query.trim().toLowerCase() === tag.query.toLowerCase();
                return (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => handleQuickTag(tag)}
                    className={`px-3 py-1 rounded-full border font-label text-label-sm transition-all duration-300 ease-out hover:-translate-y-0.5 cursor-pointer ${
                      isSelected
                        ? 'bg-forest-pine text-on-forest-pine border-forest-pine'
                        : tag.tone === 'cerulean'
                          ? 'bg-cerulean-tint text-on-cerulean-tint border-cerulean-blue/30 hover:border-cerulean-blue'
                          : 'bg-stone-surface text-ink-charcoal border-border-architectural hover:bg-primary-tint hover:text-on-primary-tint hover:border-primary/40'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <p role="status" className="font-body text-body-sm text-primary">
                {feedback}
              </p>
            )}

            {/* Micro-Level Clinical Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-border-architectural/80">
              {HERO_MICRO_TRUST.map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 font-label text-[12px] text-muted-slate"
                  >
                    <Icon size={14} className="text-primary shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>
          </CardReveal>
        </div>

        {/* Right Column (40% -> 5 cols): Cuberto Clip-Reveal Counter Visual + Animated Bento Stack */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-w-0 relative z-10">
          {/* (a) Clip-Path + Scale Entry Hero Media Card with 1.2s Counter-Scale Hover */}
          <ClipMediaReveal
            src={counterImage}
            fallbackSrc="/images/home-counter.png"
            alt={`${branch?.name || 'Medora Apothecary'} licensed pharmacy counter in New Delhi`}
            immediate
            delay={0.12}
            parallaxSpeed={6}
            loading="eager"
            fetchPriority="high"
            data-cursor="COUNTER"
            className="rounded-xl border border-border-architectural hover:border-primary/50 bg-card-surface"
            mediaClassName="h-[235px] sm:h-[310px] lg:h-[340px] 2xl:h-[380px]"
          >
            {/* Floating Opaque Top-Left Cold-Chain Sensor Pill (Zero Glassmorphism) */}
            <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card-surface border border-border-architectural shadow-popover font-label text-[11px] font-semibold text-ink-charcoal tabular-nums">
              <Snowflake size={13} className="text-cerulean-strong shrink-0" aria-hidden="true" />
              <span>Cold-Chain {Number(fridgeTemp).toFixed(1)}°C OK</span>
            </div>

            {/* Bottom Forest Pine Live SKU Verification Ticket */}
            <CardReveal
              immediate
              delay={0.44}
              y={24}
              duration={1.35}
              className="relative sm:absolute sm:bottom-3.5 sm:left-3.5 sm:right-3.5 z-10"
            >
              <div className="bg-forest-pine text-on-forest-pine sm:rounded-lg p-4 border-t sm:border border-primary/45 flex items-center justify-between gap-3 transition-colors duration-300 hover:border-primary-tint/70">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-lg bg-primary/35 border border-primary/60 inline-flex items-center justify-center shrink-0">
                    <PackageCheck size={20} className="text-primary-tint" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
                      <AnimatedCounter value={12480} suffix="+" /> SKUs Verified Live
                    </p>
                    <p className="font-body text-body-sm text-primary-tint leading-snug mt-0.5">
                      Direct distributor cold-chain &amp; batch logs
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-[11px] font-semibold shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  <span>Live</span>
                </span>
              </div>
            </CardReveal>
          </ClipMediaReveal>

          {/* (b) Animated Staggered Split Bento Mini-Cards with Cuberto Hover Micro-Lift & Arrow Slide */}
          <CardReveal
            immediate
            delay={0.48}
            y={52}
            duration={1.65}
            stagger={0.12}
            selector=".hero-bento-card"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch"
          >
            <Link
              to={PUBLIC_ROUTES.LOCATION}
              className="hero-bento-card cb-bento-card bg-amber-tint border border-border-architectural hover:border-amber-turmeric rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-9 h-9 rounded-lg bg-card-surface border border-amber-turmeric/35 inline-flex items-center justify-center shrink-0">
                  <Truck size={18} className="text-amber-turmeric" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-on-amber-tint tabular-nums">
                  <span>South Delhi</span>
                  <ArrowUpRight size={14} className="cb-bento-arrow shrink-0" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="font-display text-headline-sm text-on-amber-tint leading-snug">
                  45-Min Local Dispatch
                </p>
                <p className="font-body text-body-sm text-ink-charcoal mt-1">
                  Insulated rider bags &amp; store pickup
                </p>
              </div>
            </Link>

            <Link
              to={PUBLIC_ROUTES.PHARMACIST}
              className="hero-bento-card cb-bento-card bg-primary-tint border border-border-architectural hover:border-primary rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-9 h-9 rounded-lg bg-card-surface border border-primary/30 inline-flex items-center justify-center shrink-0">
                  <Stethoscope size={18} className="text-primary" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-on-primary-tint">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      primaryPharmacist?.onDutyNow !== false ? 'bg-primary' : 'bg-amber-turmeric'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{primaryPharmacist?.onDutyNow !== false ? 'On Duty' : 'By Appt'}</span>
                  <ArrowUpRight size={14} className="cb-bento-arrow shrink-0" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="font-display text-headline-sm text-on-primary-tint leading-snug">
                  {pharmacistName}
                </p>
                <p className="font-body text-body-sm text-muted-slate mt-1">
                  Chief Pharmacist · Reg. Desk
                </p>
              </div>
            </Link>
          </CardReveal>
        </div>
      </div>
    </section>
  );
}
