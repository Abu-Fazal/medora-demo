import EmptyState from './EmptyState';
import './ui.css';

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
    <div className={`ui-table-shell ${className}`}>
      <div className="ui-table-scroll" data-lenis-prevent>
        <table className="ui-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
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
          <tbody>
            {rows.map((row, idx) => (
              <tr key={typeof rowKey === 'function' ? rowKey(row, idx) : row[rowKey]}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={col.tabular ? 'tabular-nums' : ''}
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
