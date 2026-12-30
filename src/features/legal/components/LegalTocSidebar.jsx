import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';

export default function LegalTocSidebar({
  sections = [],
  activeId,
  onSelectSection,
  relatedLink = null,
  ariaLabel = 'Document Sections'
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    sections.findIndex((item) => item.id === activeId)
  );
  const activeSection = sections[activeIndex] || sections[0];

  const handleJump = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    onSelectSection?.(id);

    const target = document.getElementById(id);
    if (!target) return;

    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -104, duration: 0.7 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="w-full lg:w-[268px] xl:w-[280px] shrink-0 lg:sticky lg:top-[96px] print:hidden">
      <div className="bg-card-surface border border-border-architectural rounded-xl p-4 sm:p-5 lg:p-6">
        {/* Mobile Collapsible Header */}
        <div className="flex items-center justify-between gap-2 lg:block">
          <div className="min-w-0">
            <span className="font-label text-label-sm text-muted-slate uppercase tracking-wider block">
              Contents
            </span>
            <span className="lg:hidden font-label text-label-md font-semibold text-primary truncate block mt-0.5">
              {activeSection?.label}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-surface border border-border-architectural font-label text-label-sm font-medium text-ink-charcoal cursor-pointer shrink-0"
          >
            <span>Jump to</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-200 ${mobileOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Section List */}
        <nav
          aria-label={ariaLabel}
          className={`${
            mobileOpen ? 'flex' : 'hidden'
          } lg:flex flex-col gap-1 mt-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-border-architectural`}
        >
          {sections.map((item) => {
            const isActive = item.id === activeId;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleJump(e, item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`block pl-3 pr-2 py-1.5 border-l-2 font-label text-label-md transition-colors duration-state-change truncate ${
                  isActive
                    ? 'border-primary text-primary font-semibold bg-primary-tint/50 rounded-r'
                    : 'border-transparent text-muted-slate hover:text-ink-charcoal hover:border-border-strong'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Subtle Progress & Companion Legal Link */}
        <div className="hidden lg:flex flex-col gap-3 mt-5 pt-4 border-t border-border-architectural">
          <div className="flex items-center justify-between gap-2 font-label text-label-sm text-muted-slate tabular-nums">
            <span>Reading Progress</span>
            <span className="text-ink-charcoal font-semibold">
              {activeIndex + 1} / {sections.length}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-stone-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{
                width: `${sections.length > 0 ? ((activeIndex + 1) / sections.length) * 100 : 0}%`
              }}
            />
          </div>

          {relatedLink && (
            <Link
              to={relatedLink.to}
              className="inline-flex items-center justify-between gap-2 pt-1 font-label text-label-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              <span>{relatedLink.label}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
