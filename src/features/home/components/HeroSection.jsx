import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  PackageCheck,
  Pill,
  ShieldCheck,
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
  MagneticButton,
  ParallaxFrame,
  TextMaskReveal
} from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

const QUICK_SEARCH_TAGS = [
  { label: 'Dolo 650', query: 'Dolo 650', tone: 'stone' },
  { label: 'Vitamin D3', query: 'Shelcal', tone: 'stone' },
  { label: 'BP Monitors', query: 'Omron', tone: 'stone' },
  { label: 'Cold Chain', query: 'Insulin', tone: 'cerulean' }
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
        ? `Showing ${matches.length} live counter match${matches.length > 1 ? 'es' : ''} for "${tag.label}" in Greater Kailash II.`
        : `No instant match for "${tag.label}". Press Search Stock to explore full catalog.`
    );
  };

  const counterImage = activeBanner?.imageUrl || '/images/home-counter.png';
  const pharmacistName = primaryPharmacist
    ? `${primaryPharmacist.name}, ${primaryPharmacist.qualification?.split(' ')[0] || 'M.Pharm'}`
    : 'Dr. R. Verma, M.Pharm';

  return (
    <section
      id="home"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 sm:py-12 lg:py-16 2xl:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 2xl:gap-12 items-center">
        {/* Left Column (60% -> 7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5 sm:gap-6 min-w-0">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm sm:text-label-md">
            <ShieldCheck size={15} className="text-primary shrink-0" aria-hidden="true" />
            <span>
              {copy?.eyebrow ||
                `Verified Licensed Retail Pharmacy · Est. ${branch?.establishedYear || 2011}`}
            </span>
          </span>

          <TextMaskReveal immediate>
            <h1 className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] min-[2400px]:text-[64px] leading-[1.18] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words">
              {copy?.heading || 'Precision medicines, real pharmacists, zero guesswork.'}
            </h1>
          </TextMaskReveal>

          <p className="font-body text-[15px] sm:text-body-lg 2xl:text-[18px] leading-[1.58] text-muted-slate max-w-[62ch]">
            {copy?.subheading ||
              'Every strip, vial, and cold-chain biologic is batch-tracked from authorized distributors and dispensed by a registered M.Pharm clinician in Greater Kailash, New Delhi.'}
          </p>

          {/* Interactive Live Omnibox Medicine / Salt Search */}
          <div ref={searchWrapRef} className="w-full max-w-2xl 2xl:max-w-[720px] flex flex-col gap-2.5">
            <div className="relative">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row sm:items-center bg-card-surface border border-border-architectural rounded-lg p-2 sm:p-1.5 sm:pl-4 gap-2 focus-within:border-primary focus-within:shadow-focus transition-all duration-state-change"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0 px-1.5 sm:px-0">
                  <Pill size={18} className="text-muted-slate shrink-0" aria-hidden="true" />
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
                      className="p-1.5 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 cursor-pointer shrink-0"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <MagneticButton
                  type="submit"
                  className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-lg transition-colors duration-state-change cursor-pointer border-0"
                >
                  <span>{copy?.ctaLabel || 'Search Stock'}</span>
                </MagneticButton>
              </form>

              {/* Instant Search Suggestions Dropdown with Product Thumbnails */}
              {dropdownOpen && debouncedQuery.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Live medicine search matches"
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 bg-card-surface border border-border-architectural rounded-lg shadow-popover overflow-hidden"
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
                            className="flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 hover:bg-stone-surface transition-colors duration-state-change"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={med.imageUrl || '/images/med-augmentin.png'}
                                alt={med.name}
                                loading="lazy"
                                onError={(e) => {
                                  if (
                                    e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png'
                                  ) {
                                    e.currentTarget.src = '/images/med-augmentin.png';
                                  }
                                }}
                                className="w-10 h-10 rounded object-cover border border-border-architectural bg-stone-surface shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display text-[14px] sm:text-[15px] font-semibold text-ink-charcoal">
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

            {/* Quick Search Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-label text-label-sm text-muted-slate">Popular:</span>
              {QUICK_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => handleQuickTag(tag)}
                  className={`px-3 py-1 rounded-full border border-border-architectural font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                    tag.tone === 'cerulean'
                      ? 'bg-cerulean-tint text-on-cerulean-tint hover:border-cerulean-blue'
                      : 'bg-stone-surface text-ink-charcoal hover:bg-card-surface hover:border-border-strong'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {feedback && (
              <p role="status" className="font-body text-body-sm text-primary">
                {feedback}
              </p>
            )}
          </div>
        </div>

        {/* Right Column (40% -> 5 cols): Colorful Bento Showcase Stack */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
          {/* (a) Warm-lit pharmacy counter photograph card + opaque Forest Pine verification ticket */}
          <div
            className="relative rounded-xl border border-border-architectural bg-card-surface overflow-hidden"
            data-cursor="COUNTER"
          >
            <ParallaxFrame
              src={counterImage}
              fallbackSrc="/images/home-counter.png"
              alt={`${branch?.name || 'Medora Apothecary'} licensed pharmacy counter in New Delhi`}
              speed={8}
              loading="eager"
              className="w-full h-[230px] sm:h-[310px] lg:h-[330px] 2xl:h-[370px]"
            />
            <div className="relative sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-forest-pine text-on-forest-pine sm:rounded-lg p-4 border-t sm:border border-primary/40 flex items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <PackageCheck size={22} className="text-primary-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
                    <AnimatedCounter value={12480} suffix="+" /> SKUs Verified Live
                  </p>
                  <p className="font-body text-body-sm text-primary-tint leading-snug mt-0.5">
                    Direct distributor cold-chain &amp; batch logs
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm shrink-0">
                Live
              </span>
            </div>
          </div>

          {/* (b) Split Mini-Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <Link
              to={PUBLIC_ROUTES.LOCATION}
              className="bg-amber-tint border border-border-architectural hover:border-amber-turmeric rounded-lg p-4 flex flex-col justify-between gap-3 transition-colors duration-state-change"
            >
              <div className="flex items-center justify-between gap-2">
                <Truck size={20} className="text-on-amber-tint shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-amber-tint tabular-nums">
                  South Delhi
                </span>
              </div>
              <div>
                <p className="font-display text-headline-sm text-on-amber-tint leading-snug">
                  45-Min Local Dispatch
                </p>
                <p className="font-body text-body-sm text-ink-charcoal mt-1">
                  Insulated rider bags
                </p>
              </div>
            </Link>

            <Link
              to={PUBLIC_ROUTES.PHARMACIST}
              className="bg-primary-tint border border-border-architectural hover:border-primary rounded-lg p-4 flex flex-col justify-between gap-3 transition-colors duration-state-change"
            >
              <div className="flex items-center justify-between gap-2">
                <Stethoscope size={20} className="text-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-primary-tint">
                  {primaryPharmacist?.onDutyNow !== false ? 'On Duty' : 'By Appt'}
                </span>
              </div>
              <div>
                <p className="font-display text-headline-sm text-on-primary-tint leading-snug">
                  {pharmacistName}
                </p>
                <p className="font-body text-body-sm text-muted-slate mt-1">Chief Pharmacist</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
