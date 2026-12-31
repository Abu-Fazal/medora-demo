import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, FileText, QrCode, Thermometer } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { STORAGE_TYPES } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { CardReveal, CropTextReveal, MOTION_EASE, ScrollStaggerGroup } from '../../../shared/animations';
import { Badge, Tabs } from '../../../shared/ui';
import { getStockBadge } from './CatalogGridView';

export default function ClinicalSpecsTabs({
  medicine,
  substitutes = [],
  activeTab,
  onTabChange
}) {
  const tabs = [
    { key: 'overview', label: 'Overview & Uses' },
    { key: 'dosage', label: 'Dosage & Storage' },
    { key: 'safety', label: 'Safety Warnings' },
    { key: 'alternatives', label: 'Generic Alternatives', count: substitutes.length }
  ];

  const currentPrice = medicine.consumerSellingPrice || medicine.mrp;

  const rxMandateText =
    medicine.schedule === 'H1'
      ? 'Schedule H1 drug. Valid doctor registration and statutory patient entry required at pickup.'
      : medicine.schedule === 'H'
        ? 'Schedule H drug. Valid clinician Rx required at pickup or dispatch.'
        : 'Over-the-Counter formulation. Pharmacist dosage counseling available free at desk.';

  const storageTip =
    medicine.storageInstructions ||
    (medicine.storageType === STORAGE_TYPES.COLD
      ? 'Keep refrigerated strictly at 2°C to 8°C. Do not freeze.'
      : 'Store below 25°C in a dry place away from direct light.');

  return (
    <section
      id="clinical-specs"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16"
    >
      <CardReveal y={44} duration={1.45}>
      <div className="bg-card-surface border border-border-architectural rounded-xl overflow-hidden">
        {/* Motion layoutId Underline Tabs */}
        <div className="bg-stone-surface px-4 sm:px-6 pt-2">
          <Tabs
            tabs={tabs}
            activeKey={activeTab}
            onChange={onTabChange}
            layoutId="medicine-spec-tab-bar"
            ariaLabel="Clinical Specifications"
            className="border-b-0"
          />
        </div>
        <div className="h-px bg-border-architectural" />

        <div className="p-5 sm:p-6 lg:p-8 flex flex-col gap-8">
          {/* Active Tab Content Panel */}
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: MOTION_EASE }}
                className="flex flex-col gap-3"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal">
                  Clinical Overview &amp; Therapeutic Uses
                </h2>
                <p className="font-body text-body-md text-muted-slate max-w-prose leading-relaxed">
                  {medicine.overview ||
                    `${medicine.name} (${medicine.genericName}) is a verified clinical formulation manufactured by ${medicine.manufacturer}.`}
                </p>
              </motion.div>
            )}

            {activeTab === 'dosage' && (
              <motion.div
                key="dosage"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: MOTION_EASE }}
                className="flex flex-col gap-3"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal">
                  Dosage &amp; Storage Guidance
                </h2>
                <p className="font-body text-body-md text-muted-slate max-w-prose leading-relaxed">
                  {medicine.dosageGuidance ||
                    'Follow the exact dosing schedule prescribed by your clinician. Do not alter duration without medical consultation.'}
                </p>
                <p className="font-body text-body-sm text-ink-charcoal bg-stone-surface border border-border-architectural rounded-lg p-3.5 max-w-prose">
                  <strong>Storage Instruction:</strong> {storageTip}
                </p>
              </motion.div>
            )}

            {activeTab === 'safety' && (
              <motion.div
                key="safety"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: MOTION_EASE }}
                className="flex flex-col gap-3"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal">
                  Contraindications &amp; Safety Warnings
                </h2>
                <p className="font-body text-body-md text-muted-slate max-w-prose leading-relaxed">
                  {medicine.safetyWarnings ||
                    'Consult our dispensing pharmacist regarding known drug allergies, pregnancy, lactation, or concurrent medications.'}
                </p>
              </motion.div>
            )}

            {activeTab === 'alternatives' && (
              <motion.div
                key="alternatives"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: MOTION_EASE }}
                className="flex flex-col gap-3"
              >
                <h2 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal">
                  Pharmacist-Verified Bioequivalent Substitutes
                </h2>
                <p className="font-body text-body-md text-muted-slate max-w-prose leading-relaxed">
                  {substitutes.length > 0
                    ? `All listed alternatives match the exact ${medicine.genericName} composition and strength, stocked directly from authorized distributors.`
                    : `No alternate brand with the exact ${medicine.genericName} salt is currently listed online. Speak with our chief pharmacist for equivalent clinical options.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 4 Colorful Key-Info Callout Boxes */}
          <ScrollStaggerGroup
            selector=".spec-callout-card"
            y={40}
            duration={1.35}
            stagger={0.09}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="spec-callout-card cb-bento-card bg-cerulean-tint border border-border-architectural hover:border-cerulean-blue/50 rounded-lg p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-on-cerulean-tint">
                <Thermometer size={16} aria-hidden="true" className="shrink-0" />
                <span className="font-label text-label-md font-semibold">Storage Temperature</span>
              </div>
              <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
                {storageTip}
              </p>
            </div>

            <div className="spec-callout-card cb-bento-card bg-terracotta-tint border border-border-architectural hover:border-accent-terracotta/50 rounded-lg p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-on-terracotta-tint">
                <FileText size={16} aria-hidden="true" className="shrink-0" />
                <span className="font-label text-label-md font-semibold">Prescription Mandate</span>
              </div>
              <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
                {rxMandateText}
              </p>
            </div>

            <div className="spec-callout-card cb-bento-card bg-amber-tint border border-border-architectural hover:border-amber-turmeric/50 rounded-lg p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-on-amber-tint">
                <AlertTriangle size={16} aria-hidden="true" className="shrink-0" />
                <span className="font-label text-label-md font-semibold">Clinical Precaution</span>
              </div>
              <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
                {medicine.safetyWarnings ||
                  'Avoid self-medication. Verify interactions with Dr. Verma before starting.'}
              </p>
            </div>

            <div className="spec-callout-card cb-bento-card bg-primary-tint border border-border-architectural hover:border-primary/50 rounded-lg p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-on-primary-tint">
                <QrCode size={16} aria-hidden="true" className="shrink-0" />
                <span className="font-label text-label-md font-semibold">
                  Authenticity &amp; Billing
                </span>
              </div>
              <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
                Direct authorized-distributor batch verification with computerized GST invoice on
                every pack.
              </p>
            </div>
          </ScrollStaggerGroup>

          {/* Same-Salt Substitute Comparison Table */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CropTextReveal
                as="h3"
                text="Same-Salt Substitute Comparison"
                accentPhrase="Substitute Comparison"
                accentClassName="text-primary"
                className="font-display text-headline-sm text-ink-charcoal"
              />
              <span className="font-label text-label-sm text-muted-slate">
                Dispensed strictly on clinician / pharmacist verification
              </span>
            </div>

            {substitutes.length > 0 ? (
              <div
                className="border border-border-architectural rounded-lg overflow-x-auto"
                data-lenis-prevent
              >
                <table className="w-full text-left border-collapse">
                  <thead className="bg-stone-surface border-b border-border-architectural">
                    <tr>
                      <th className="py-3 px-4 font-label text-label-sm font-semibold text-muted-slate whitespace-nowrap">
                        Alternative Brand
                      </th>
                      <th className="py-3 px-4 font-label text-label-sm font-semibold text-muted-slate whitespace-nowrap">
                        Salt Match
                      </th>
                      <th className="py-3 px-4 font-label text-label-sm font-semibold text-muted-slate whitespace-nowrap">
                        Counter Price / MRP
                      </th>
                      <th className="py-3 px-4 font-label text-label-sm font-semibold text-muted-slate whitespace-nowrap">
                        Stock Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-architectural font-body text-body-sm">
                    {substitutes.map((sub) => {
                      const subStock = getStockBadge(sub);
                      const subPrice = sub.consumerSellingPrice || sub.mrp;
                      const savesAmount = currentPrice - subPrice;
                      return (
                        <tr
                          key={sub.medicineId}
                          className="adm-row"
                        >
                          <td className="py-3 px-4">
                            <Link
                              to={`/medicines/${sub.medicineId}`}
                              className="font-label text-label-md font-semibold text-ink-charcoal hover:text-primary transition-colors"
                            >
                              {sub.name}
                            </Link>
                            <span className="block font-body text-label-sm text-muted-slate">
                              {sub.manufacturer} · {sub.packSize}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-muted-slate">
                            100% Exact Match ({sub.strength || sub.genericName})
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-label text-label-md font-semibold text-ink-charcoal">
                                {formatINR(subPrice)}
                              </span>
                              {savesAmount > 1 && (
                                <Badge variant="primary" tabular>
                                  -{formatINR(savesAmount, { showDecimals: false })}
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant={subStock.variant} dot={subStock.dot} tabular>
                              {subStock.label}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-stone-surface border border-border-architectural flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-body-sm text-muted-slate">
                  No direct online substitute listed for {medicine.name}. Our pharmacist can check
                  same-salt stock at the counter.
                </p>
                <Link
                  to={PUBLIC_ROUTES.PHARMACIST}
                  className="font-label text-label-md font-semibold text-primary hover:underline shrink-0"
                >
                  Consult Pharmacist Desk
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      </CardReveal>
    </section>
  );
}
