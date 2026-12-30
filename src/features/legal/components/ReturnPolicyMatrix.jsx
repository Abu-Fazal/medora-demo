const RETURN_ROWS = [
  {
    type: 'Room-Temp Tablets & Capsules',
    window: 'Within 7 Days',
    eligible: true,
    condition: 'Unopened full strip, intact foil seal, original GST bill'
  },
  {
    type: 'Medical Devices & Monitors',
    window: 'Within 7 Days',
    eligible: true,
    condition: 'Unopened box or verified manufacturing defect'
  },
  {
    type: 'Cold-Chain (2°C–8°C) Biologics',
    window: 'Non-Returnable',
    eligible: false,
    condition: 'Cannot be re-stocked once dispatched from pharmacy'
  },
  {
    type: 'Opened Syrups / Inhalers / Creams',
    window: 'Non-Returnable',
    eligible: false,
    condition: 'Hygiene & tamper-seal safety policy'
  }
];

function ReturnWindowBadge({ label, eligible }) {
  if (eligible) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums whitespace-nowrap">
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-terracotta-tint text-on-terracotta-tint font-label text-label-sm font-semibold whitespace-nowrap">
      {label}
    </span>
  );
}

export default function ReturnPolicyMatrix() {
  return (
    <div className="bg-card-surface border border-border-architectural rounded-xl overflow-hidden">
      {/* Compact Architectural Table (sm+ viewports and print) */}
      <div className="hidden sm:block print:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-ink-charcoal">
              <th scope="col" className="py-3 px-4 font-semibold">
                Product Type
              </th>
              <th scope="col" className="py-3 px-4 font-semibold whitespace-nowrap">
                Return Window
              </th>
              <th scope="col" className="py-3 px-4 font-semibold">
                Required Condition
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal">
            {RETURN_ROWS.map((row) => (
              <tr key={row.type} className="align-top hover:bg-page-canvas/70 transition-colors">
                <td className="py-3.5 px-4 font-label text-label-md font-semibold text-ink-charcoal">
                  {row.type}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <ReturnWindowBadge label={row.window} eligible={row.eligible} />
                </td>
                <td className="py-3.5 px-4 text-muted-slate leading-relaxed">
                  {row.condition}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stacked Scannable Cards (< sm mobile viewports, 320px safe) */}
      <div className="sm:hidden print:hidden divide-y divide-border-architectural">
        {RETURN_ROWS.map((row) => (
          <div key={row.type} className="p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <span className="font-label text-label-md font-semibold text-ink-charcoal leading-snug">
                {row.type}
              </span>
              <ReturnWindowBadge label={row.window} eligible={row.eligible} />
            </div>
            <p className="font-body text-body-sm text-muted-slate leading-relaxed">
              {row.condition}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
