import EmptyState from './EmptyState';

export default function DataTable({
  columns = [],
  rows = [],
  rowKey = (row, idx) => row.id || idx,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  className = ''
}) {
  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div
      className={`bg-card-surface border border-border-architectural rounded-md overflow-hidden ${className}`}
    >
      <div className="w-full overflow-x-auto" data-lenis-prevent>
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="bg-stone-surface border-b border-border-architectural">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3.5 py-2.5 text-label-sm font-semibold text-muted-slate whitespace-nowrap"
                  style={{
                    textAlign: col.align || 'left',
                    width: col.width || 'auto'
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural">
            {rows.map((row, idx) => (
              <tr
                key={typeof rowKey === 'function' ? rowKey(row, idx) : row[rowKey]}
                className="hover:bg-stone-surface/60 transition-colors duration-state-change"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3.5 py-3 text-ink-charcoal align-middle ${
                      col.tabular ? 'tabular-nums' : ''
                    }`}
                    style={{ textAlign: col.align || 'left' }}
                  >
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
