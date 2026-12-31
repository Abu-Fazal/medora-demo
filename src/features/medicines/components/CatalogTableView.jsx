import { Link } from 'react-router-dom';
import { formatINR } from '../../../core/utils/formatters';
import { CardReveal } from '../../../shared/animations';
import { Badge, DataTable } from '../../../shared/ui';
import { getClassBadge, getStockBadge } from './CatalogGridView';

export default function CatalogTableView({ items = [], onCheckStore }) {
  const columns = [
    {
      key: 'name',
      header: 'Brand & Pack',
      render: (med) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Link
            to={`/medicines/${med.medicineId}`}
            className="cb-media-card block w-10 h-10 rounded border border-border-architectural bg-stone-surface shrink-0"
          >
            <img
              src={med.imageUrl || '/images/med-augmentin.png'}
              alt={med.name}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                if (e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png') {
                  e.currentTarget.src = '/images/med-augmentin.png';
                }
              }}
              className="cb-media-img w-full h-full object-cover"
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/medicines/${med.medicineId}`}
              className="font-label text-label-md font-semibold text-ink-charcoal hover:text-primary transition-colors block"
            >
              {med.name}
            </Link>
            <span className="font-body text-label-sm text-muted-slate block">
              {med.packSize} · {med.manufacturer}
            </span>
          </div>
        </div>
      )
    },
    {
      key: 'genericName',
      header: 'Generic Salt',
      render: (med) => (
        <span className="font-body text-body-sm text-muted-slate block min-w-[180px]">
          {med.genericName}
        </span>
      )
    },
    {
      key: 'class',
      header: 'Class',
      render: (med) => {
        const badge = getClassBadge(med);
        return <Badge variant={badge.variant}>{badge.label}</Badge>;
      }
    },
    {
      key: 'stockStatus',
      header: 'Live Stock',
      render: (med) => {
        const badge = getStockBadge(med);
        return (
          <Badge variant={badge.variant} dot={badge.dot} tabular>
            {badge.label}
          </Badge>
        );
      }
    },
    {
      key: 'mrp',
      header: 'Price / MRP',
      tabular: true,
      render: (med) => {
        const displayPrice = med.consumerSellingPrice || med.mrp;
        const hasDiscount = med.mrp && displayPrice < med.mrp;
        return (
          <div className="flex flex-col">
            <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums">
              {formatINR(displayPrice)}
            </span>
            {hasDiscount && (
              <span className="font-label text-[11px] text-muted-slate line-through tabular-nums">
                MRP {formatINR(med.mrp)}
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (med) => (
        <div className="inline-flex items-center justify-end gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => onCheckStore?.(med)}
            className="px-2.5 py-1 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm text-ink-charcoal transition-colors cursor-pointer"
          >
            Check Store
          </button>
          <Link
            to={`/medicines/${med.medicineId}`}
            className="font-label text-label-sm font-semibold text-primary hover:underline"
          >
            View Details
          </Link>
        </div>
      )
    }
  ];

  return (
    <CardReveal immediate y={24} duration={1.05}>
      <DataTable columns={columns} rows={items} rowKey="medicineId" />
    </CardReveal>
  );
}
