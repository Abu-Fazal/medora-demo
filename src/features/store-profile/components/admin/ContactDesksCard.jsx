import { AlertTriangle } from 'lucide-react';
import { Toggle } from '../../../../shared/ui';

export default function ContactDesksCard({ draft, onChangeField, onChangeAmenity }) {
  const disclaimerEnabled = draft.amenities?.emergencyDisclaimerEnabled !== false;

  return (
    <section
      aria-labelledby="contact-desks-heading"
      className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 pb-4 border-b border-border-architectural">
        <div>
          <h2 id="contact-desks-heading" className="font-display text-headline-sm text-ink-charcoal">
            2. Contact &amp; Emergency Desks
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Direct telephone lines, WhatsApp Rx desk, and statutory medical disclaimer
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-terracotta-tint text-on-terracotta-tint font-label text-label-sm font-semibold shrink-0">
          Live Desk
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="input-phone"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Primary Store Phone
          </label>
          <input
            id="input-phone"
            type="tel"
            value={draft.phone || ''}
            onChange={(e) => onChangeField('phone', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-emergency-phone"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Emergency Desk Phone
          </label>
          <input
            id="input-emergency-phone"
            type="tel"
            value={draft.emergencyPhone || ''}
            onChange={(e) => onChangeField('emergencyPhone', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-whatsapp"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Prescription WhatsApp Number
          </label>
          <input
            id="input-whatsapp"
            type="tel"
            value={draft.whatsapp || ''}
            onChange={(e) => onChangeField('whatsapp', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>

        <div>
          <label
            htmlFor="input-email"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5"
          >
            Official Email
          </label>
          <input
            id="input-email"
            type="email"
            value={draft.email || ''}
            onChange={(e) => onChangeField('email', e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus"
          />
        </div>
      </div>

      {/* Dedicated Emergency Contact Info Card */}
      <div className="bg-terracotta-tint/60 border border-accent-terracotta/40 rounded-lg p-4 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-md font-semibold text-ink-charcoal inline-flex items-center gap-2">
            <AlertTriangle
              size={16}
              className="text-accent-terracotta-strong shrink-0"
              aria-hidden="true"
            />
            <span>Emergency Contact Info (After-Hours &amp; 112 / 102)</span>
          </span>
          <Toggle
            checked={disclaimerEnabled}
            onChange={(val) => onChangeAmenity('emergencyDisclaimerEnabled', val)}
            ariaLabel="Toggle 112/102 medical emergency disclaimer on public Contact page"
          />
        </div>
        <p className="font-body text-body-sm text-ink-charcoal tabular-nums leading-relaxed">
          On-call Pharmacist Desk:{' '}
          <strong className="font-semibold">{draft.emergencyPhone || '+91 11 4082 9199'}</strong> ·
          Acute medical emergencies: dial <strong className="font-semibold">112 / 102</strong>{' '}
          immediately.
        </p>
      </div>
    </section>
  );
}
