import { RefreshCw, ShieldCheck, Snowflake } from 'lucide-react';
import { AdminStaggerGrid, AdminStaggerItem, TextMaskReveal } from '../../../shared/animations';

export default function LoginBrandPanel({ branch, licenceSummary, skuCount }) {
  const shortBranch =
    branch?.branchId === 'branch_gk2'
      ? 'GK-II Storefront & Inventory Desk'
      : `${branch?.shortName || 'GK-II'} Storefront & Inventory Desk`;

  const coldChainTemp = branch?.coldChainFridges?.[0]?.tempC;
  const coldChainLabel = coldChainTemp ? `2°C–8°C OK (${coldChainTemp}°C)` : '2°C–8°C OK';

  const statusRows = [
    {
      icon: ShieldCheck,
      label: 'Live Form 20/21 Licence Vault',
      value: `${licenceSummary.validCount}/${licenceSummary.total} Valid`
    },
    {
      icon: Snowflake,
      label: 'Batch & Cold-Chain Expiry Alerts',
      value: coldChainLabel
    },
    {
      icon: RefreshCw,
      label: 'Instant Public Catalog Sync',
      value: `${skuCount} Live SKUs`
    }
  ];

  return (
    <section
      aria-label="Medora Admin Console Overview"
      className="w-full lg:w-[45%] bg-forest-pine text-on-forest-pine bg-[linear-gradient(to_right,rgba(230,244,241,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(230,244,241,0.08)_1px,transparent_1px)] bg-[length:32px_32px] border-b lg:border-b-0 lg:border-r border-primary/30 px-5 py-8 sm:px-8 sm:py-10 lg:p-12 2xl:p-16 flex flex-col justify-between"
    >
      <div className="w-full max-w-[520px] mx-auto flex-1 flex flex-col justify-between gap-10 lg:gap-12">
        {/* Top Brand Lockup */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <svg
              width="36"
              height="36"
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-200 hover:rotate-3 shrink-0"
            >
              <rect x="0.5" y="0.5" width="33" height="33" rx="8" fill="#0F766E" stroke="#E6F4F1" />
              <path d="M14 8H20V14H26V20H20V26H14V20H8V14H14V8Z" fill="#FAF9F6" />
              <rect x="13" y="15" width="8" height="4" rx="2" fill="#0B2E26" />
            </svg>
            <div className="flex flex-col">
              <span className="font-display text-headline-md text-on-forest-pine leading-none">
                Medora
              </span>
              <span className="font-label text-label-sm text-primary-tint leading-none mt-1">
                Admin Console
              </span>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums">
            v2.4 Internal
          </span>
        </div>

        {/* Center Editorial Headline & 3 Crisp Status Rows */}
        <div className="flex flex-col gap-7 max-w-[460px]">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/30 border border-primary/50 font-label text-label-sm text-primary-tint mb-4">
              <span
                className="w-2 h-2 rounded-full bg-primary-tint inline-block shrink-0 animate-pulse"
                aria-hidden="true"
              />
              <span>{shortBranch}</span>
            </span>

            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg text-on-forest-pine leading-[1.18] tracking-[-0.025em] font-bold">
                Manage stock, compliance, and your storefront from one desk.
              </h1>
            </TextMaskReveal>
          </div>

          <AdminStaggerGrid stagger={0.07} delay={0.12} className="flex flex-col gap-3">
            {statusRows.map((row) => {
              const Icon = row.icon;
              return (
                <AdminStaggerItem key={row.label} y={10}>
                  <div className="group bg-forest-pine-hover border border-primary/45 hover:border-primary hover:translate-x-1 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 transition-all duration-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        size={16}
                        className="adm-icon text-primary-tint shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-label text-label-md text-on-forest-pine">
                        {row.label}
                      </span>
                    </div>
                    <span className="font-label text-label-sm font-semibold text-primary-tint tabular-nums shrink-0">
                      {row.value}
                    </span>
                  </div>
                </AdminStaggerItem>
              );
            })}
          </AdminStaggerGrid>
        </div>

        {/* Bottom Compliance Note */}
        <div className="pt-5 border-t border-primary/30 flex flex-wrap items-center justify-between gap-2 font-label text-label-sm text-primary-tint">
          <span>Authorized Pharmacy Staff Only · Session Logged</span>
          <span className="tabular-nums">{branch?.licenceNo || 'DL-ND/20/2026/048192'}</span>
        </div>
      </div>
    </section>
  );
}
