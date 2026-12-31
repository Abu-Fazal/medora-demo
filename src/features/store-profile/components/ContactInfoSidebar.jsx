import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { MOTION_EASE, ScrollStaggerGroup } from '../../../shared/animations';

function formatTime12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export default function ContactInfoSidebar({ branch }) {
  const [openFaqId, setOpenFaqId] = useState('availability');

  const whatsapp = branch?.whatsapp || '+91 98110 42910';
  const showDisclaimer = branch?.amenities?.emergencyDisclaimerEnabled !== false;

  const monHours = (branch?.hours || []).find((h) => h.day === 'Monday');
  const sunHours = (branch?.hours || []).find((h) => h.day === 'Sunday');

  const monSatText = monHours
    ? `${formatTime12h(monHours.open)} – ${formatTime12h(monHours.close)}`
    : '8:00 AM – 11:00 PM';
  const sunText = sunHours
    ? sunHours.closed
      ? 'Closed'
      : `${formatTime12h(sunHours.open)} – ${formatTime12h(sunHours.close)}`
    : '9:00 AM – 10:00 PM';

  const faqs = [
    {
      id: 'availability',
      q: 'How do I confirm medicine availability?',
      a: `Use the Stock Check topic on the left or WhatsApp ${whatsapp}. Our counter checks physical shelf batch numbers and replies within 15 minutes.`
    },
    {
      id: 'digital-rx',
      q: 'Do you accept digital prescriptions?',
      a: "Yes, legible digital or scanned prescriptions bearing the doctor's registration number, date, and patient name are accepted for Schedule H verification."
    },
    {
      id: 'cold-chain',
      q: 'How is 2°C–8°C cold-chain delivery handled?',
      a: 'Insulin pens and biologics travel in validated gel-pack insulated pouches with a temperature strip checked at handover.'
    },
    {
      id: 'returns',
      q: 'Can I return unopened medicines?',
      a: 'Unopened room-temperature strips with the original GST invoice are eligible within 7 days. Cold-chain items cannot be returned once dispatched.'
    }
  ];

  return (
    <ScrollStaggerGroup
      selector=".contact-sidebar-card"
      y={48}
      duration={1.5}
      stagger={0.12}
      className="flex flex-col gap-5 sm:gap-6 min-w-0"
    >
      {/* 112 / 102 Medical Emergency Disclaimer Card */}
      {showDisclaimer && (
        <div className="contact-sidebar-card cb-bento-card bg-amber-tint border border-amber-turmeric/40 hover:border-amber-turmeric/70 rounded-xl p-5 sm:p-6 flex items-start gap-3.5 transition-colors duration-state-change">
          <AlertTriangle
            size={20}
            className="text-amber-turmeric shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h3 className="font-display text-headline-sm text-on-amber-tint">
              Medical Emergency Notice
            </h3>
            <p className="font-body text-body-sm text-on-amber-tint mt-1.5 leading-relaxed">
              For life-threatening emergencies call <strong className="tabular-nums">112 / 102</strong>{' '}
              immediately or visit the nearest hospital casualty ward. Pharmacy messaging is not an
              emergency triage line.
            </p>
          </div>
        </div>
      )}

      {/* Desk & Counter Hours Mini-Table */}
      <div className="contact-sidebar-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 transition-colors duration-state-change">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border-architectural mb-3">
          <h3 className="font-display text-headline-sm text-ink-charcoal">
            Desk &amp; Counter Hours
          </h3>
          <Link
            to={PUBLIC_ROUTES.LOCATION}
            className="font-label text-label-sm font-semibold text-primary hover:underline"
          >
            View Store Map →
          </Link>
        </div>

        <div className="divide-y divide-border-architectural font-body text-body-sm">
          <div className="py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-slate">Monday – Saturday</span>
            <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums">
              {monSatText}
            </span>
          </div>
          <div className="py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-slate">Sunday &amp; Public Holidays</span>
            <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums">
              {sunText}
            </span>
          </div>
          <div className="pt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-slate">Same-Day Local Dispatch Cutoff</span>
            <span className="font-label text-label-md font-semibold text-primary tabular-nums">
              9:30 PM Daily
            </span>
          </div>
        </div>
      </div>

      {/* Motion FAQ Accordion */}
      <div className="contact-sidebar-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 transition-colors duration-state-change">
        <h3 className="font-display text-headline-sm text-ink-charcoal mb-3">Quick Answers</h3>
        <div className="divide-y divide-border-architectural">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-3 text-left bg-transparent border-0 p-0 cursor-pointer font-label text-label-md font-semibold text-ink-charcoal hover:text-primary transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`text-muted-slate shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${faq.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: MOTION_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="font-body text-body-sm text-muted-slate pt-2 leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </ScrollStaggerGroup>
  );
}
