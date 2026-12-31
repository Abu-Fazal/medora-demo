import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  Copy,
  Eye,
  FileText,
  PackageCheck,
  ReceiptText,
  Snowflake
} from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import {
  CropTextReveal,
  CubertoButton,
  ScrollStaggerGroup
} from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

function getCardIcon(lic) {
  if (lic.coldChainVerified || lic.formType === '21') {
    return { Icon: Snowflake, cls: 'text-cerulean-blue' };
  }
  if (lic.formType === 'GST') {
    return { Icon: ReceiptText, cls: 'text-amber-turmeric' };
  }
  if (String(lic.formType).includes('20B')) {
    return { Icon: PackageCheck, cls: 'text-primary' };
  }
  return { Icon: FileText, cls: 'text-primary' };
}

function getStatusBadge(lic) {
  if (lic.status === 'EXPIRED') return { label: 'Expired', variant: 'terracotta' };
  if (lic.status === 'RENEW_SOON') return { label: 'Renewal In Progress', variant: 'amber' };
  if (lic.formType === 'GST') return { label: 'Verified', variant: 'primary' };
  return { label: 'Active', variant: 'primary' };
}

export default function LicenceCardsGrid({ licences = [], branch, onPreview }) {
  const [copiedId, setCopiedId] = useState('');

  const handleCopy = async (value) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
    } catch {
      // Fallback still gives confirmation toast in sandboxed demo contexts
    }
    setCopiedId(value);
    toast.success(`Copied ${value}`);
    setTimeout(() => {
      setCopiedId((curr) => (curr === value ? '' : curr));
    }, 2200);
  };

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-12 lg:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <CropTextReveal
            as="h2"
            variant="heading"
            text="Active Statutory Certificates"
            className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
          />
          <CropTextReveal
            as="p"
            variant="paragraph"
            delay={0.14}
            text="Copy registration numbers to cross-verify directly on state and central regulatory portals."
            className="font-body text-body-md text-muted-slate mt-1.5"
          />
        </div>
        {copiedId && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm tabular-nums"
          >
            <Check size={14} aria-hidden="true" />
            <span>Copied {copiedId}</span>
          </span>
        )}
      </div>

      <ScrollStaggerGroup
        selector=".licence-card"
        y={56}
        duration={1.6}
        stagger={0.1}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
      >
        {licences.map((lic) => {
          const { Icon, cls } = getCardIcon(lic);
          const status = getStatusBadge(lic);
          const isGst = lic.formType === 'GST';
          const isCopied = copiedId === lic.number;

          return (
            <article
              key={lic.licenceId}
              className="licence-card cb-bento-card group bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-6 min-w-0"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-architectural pb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      size={20}
                      className={`${cls} shrink-0 transition-transform duration-500 ease-out group-hover:scale-110`}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-headline-sm text-ink-charcoal leading-snug">
                      {lic.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {lic.coldChainVerified && <Badge variant="cerulean">Cold-Chain</Badge>}
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-surface border border-border-architectural rounded-lg p-4">
                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-muted-slate block">
                      {isGst ? 'GSTIN (NCT Delhi)' : 'Licence Number'}
                    </span>
                    <span className="font-label text-label-lg text-ink-charcoal tabular-nums break-words block mt-0.5">
                      {lic.number}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-muted-slate block">
                      {isGst ? 'FSSAI Nutraceuticals' : 'Valid Until'}
                    </span>
                    <span className="font-label text-label-lg text-ink-charcoal tabular-nums break-words block mt-0.5">
                      {isGst ? branch?.fssai || '13326008001429' : formatDateDDMMMYYYY(lic.validUntil)}
                    </span>
                  </div>

                  <div className="sm:col-span-2 min-w-0">
                    <span className="font-label text-label-sm text-muted-slate block">
                      {isGst
                        ? 'Delhi Shops & Establishments Act'
                        : lic.scope
                          ? 'Scope & Issuing Authority'
                          : 'Issuing Authority'}
                    </span>
                    <span className="font-body text-body-sm text-ink-charcoal block mt-0.5 leading-relaxed">
                      {isGst
                        ? `${branch?.shopActReg || 'ND/SE/2011/04921'} · ${lic.licensedAddress}`
                        : lic.scope || lic.authority}
                    </span>
                    {!isGst && lic.scope && lic.authority && (
                      <span className="font-label text-[11px] text-muted-slate block mt-1">
                        Authority: {lic.authority}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border-architectural">
                <CubertoButton
                  type="button"
                  variant="forest"
                  onClick={() => onPreview?.(lic)}
                  data-cursor="VIEW"
                  icon={<Eye size={15} aria-hidden="true" />}
                  className="px-4 py-2 text-label-md"
                >
                  {isGst ? 'Preview Certificate' : 'Preview Scanned Copy'}
                </CubertoButton>

                <button
                  type="button"
                  onClick={() => handleCopy(lic.number)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-card-surface hover:bg-stone-surface text-ink-charcoal border border-border-architectural font-label text-label-md transition-colors duration-state-change cursor-pointer"
                >
                  {isCopied ? (
                    <Check size={15} className="text-primary" aria-hidden="true" />
                  ) : (
                    <Copy size={15} aria-hidden="true" />
                  )}
                  <span>
                    {isCopied ? 'Copied' : isGst ? 'Copy GSTIN' : 'Copy Licence No.'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </ScrollStaggerGroup>
    </section>
  );
}
