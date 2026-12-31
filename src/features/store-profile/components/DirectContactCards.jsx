import { useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Copy, Mail, MessageCircle, Phone, PhoneCall } from 'lucide-react';
import { CubertoButton, ScrollStaggerGroup } from '../../../shared/animations';

export default function DirectContactCards({ branch }) {
  const [emailCopied, setEmailCopied] = useState(false);

  const phone = branch?.phone || '+91 11 4082 9100';
  const whatsapp = branch?.whatsapp || '+91 98110 42910';
  const email = branch?.email || 'care@medorapharmacy.in';

  const telHref = `tel:${phone.replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${whatsapp.replace(/[^\d]/g, '')}`;

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      }
    } catch {
      // Fallback still notifies user cleanly
    }
    setEmailCopied(true);
    toast.success(`Copied ${email}`);
    setTimeout(() => setEmailCopied(false), 2400);
  };

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-10 lg:pb-12">
      <ScrollStaggerGroup
        selector=".contact-action-card"
        y={56}
        duration={1.6}
        stagger={0.11}
        className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch"
      >
        {/* 1. Emergency Phone Line */}
        <article className="contact-action-card cb-bento-card bg-terracotta-tint border border-border-architectural hover:border-accent-terracotta/50 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-6 min-w-0 transition-colors duration-state-change">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card-surface border border-border-architectural text-ink-charcoal font-label text-label-sm">
                <PhoneCall size={13} className="text-accent-terracotta shrink-0" aria-hidden="true" />
                <span>Emergency Phone Line</span>
              </span>
              <span className="font-label text-label-sm text-on-terracotta-tint">Urgent Rx</span>
            </div>
            <h2 className="font-display text-[22px] sm:text-kpi-lg text-on-terracotta-tint tabular-nums mt-1 leading-tight">
              {phone}
            </h2>
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Direct landline to the {branch?.shortName || 'GK-II'} dispensing counter for urgent
              stock confirmation and doctor coordination.
            </p>
          </div>

          <CubertoButton
            as="a"
            href={telHref}
            variant="accent"
            data-cursor="CALL"
            icon={<Phone size={16} aria-hidden="true" />}
            className="w-full px-5 py-2.5 text-label-lg"
          >
            Call Desk Now
          </CubertoButton>
        </article>

        {/* 2. Prescription WhatsApp Desk */}
        <article className="contact-action-card cb-bento-card bg-primary-tint border border-border-architectural hover:border-primary/50 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-6 min-w-0 transition-colors duration-state-change">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card-surface border border-border-architectural text-ink-charcoal font-label text-label-sm">
                <MessageCircle size={13} className="text-primary shrink-0" aria-hidden="true" />
                <span>Prescription WhatsApp Desk</span>
              </span>
              <span className="font-label text-label-sm text-on-primary-tint">Rx Photo</span>
            </div>
            <h2 className="font-display text-[22px] sm:text-kpi-lg text-on-primary-tint tabular-nums mt-1 leading-tight">
              {whatsapp}
            </h2>
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              Send a clear photo of your valid prescription for pharmacist verification, batch
              pricing, and pickup slot.
            </p>
          </div>

          <CubertoButton
            as="a"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            icon={<MessageCircle size={16} aria-hidden="true" />}
            className="w-full px-5 py-2.5 text-label-lg"
          >
            Chat on WhatsApp
          </CubertoButton>
        </article>

        {/* 3. Email & Bulk / Clinic Inquiry */}
        <article className="contact-action-card cb-bento-card bg-cerulean-tint border border-border-architectural hover:border-cerulean-blue/50 rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-6 min-w-0 transition-colors duration-state-change">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card-surface border border-border-architectural text-ink-charcoal font-label text-label-sm">
                <Mail size={13} className="text-cerulean-blue shrink-0" aria-hidden="true" />
                <span>Email &amp; Clinic Inquiry</span>
              </span>
              <span className="font-label text-label-sm text-on-cerulean-tint">Form 20B/21B</span>
            </div>
            <h2 className="font-display text-[19px] sm:text-[21px] xl:text-[23px] font-bold text-on-cerulean-tint break-all mt-1 leading-snug">
              {email}
            </h2>
            <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
              For clinic supply quotes, GST invoices, corporate medical kits, or formal compliance
              feedback.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <CubertoButton
              type="button"
              variant="forest"
              onClick={handleCopyEmail}
              icon={
                emailCopied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )
              }
              className="flex-1 px-4 py-2.5 text-label-lg"
            >
              {emailCopied ? 'Copied Email' : 'Copy Email'}
            </CubertoButton>
            <a
              href={`mailto:${email}`}
              aria-label={`Compose email to ${email}`}
              className="w-11 h-11 rounded-lg bg-card-surface border border-border-architectural hover:bg-stone-surface hover:border-cerulean-blue/50 text-ink-charcoal inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Mail size={17} aria-hidden="true" />
            </a>
          </div>
        </article>
      </ScrollStaggerGroup>
    </section>
  );
}
