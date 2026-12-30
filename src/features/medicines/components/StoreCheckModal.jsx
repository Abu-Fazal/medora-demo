import { Link } from 'react-router-dom';
import { MapPin, Phone, Snowflake } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { STOCK_STATUS, STORAGE_TYPES } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { Badge, Button, Modal } from '../../../shared/ui';
import { getStockBadge } from './CatalogGridView';

export default function StoreCheckModal({ medicine, branches = [], onClose }) {
  if (!medicine) return null;

  const stockBadge = getStockBadge(medicine);
  const displayPrice = medicine.consumerSellingPrice || medicine.mrp;

  return (
    <Modal
      open={Boolean(medicine)}
      onClose={onClose}
      title="Counter Stock Verification"
      description="Live branch availability at Medora Apothecary counters (exact batch allocation confirmed at dispensing)"
      maxWidth={560}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button as={Link} to={`/medicines/${medicine.medicineId}`} variant="primary" onClick={onClose}>
            Open Full Specs
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-4 p-4 rounded-lg bg-stone-surface border border-border-architectural">
          <img
            src={medicine.imageUrl || '/images/med-augmentin.png'}
            alt={medicine.name}
            className="w-16 h-16 rounded-md object-cover border border-border-architectural bg-card-surface shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-headline-sm text-ink-charcoal">{medicine.name}</h3>
              <Badge variant={stockBadge.variant} dot={stockBadge.dot}>
                {stockBadge.label}
              </Badge>
            </div>
            <p className="font-body text-body-sm text-muted-slate mt-0.5">
              {medicine.genericName} · {medicine.packSize}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <span className="font-display text-[15px] font-bold text-ink-charcoal tabular-nums">
                {formatINR(displayPrice)}
              </span>
              {medicine.storageType === STORAGE_TYPES.COLD && (
                <span className="inline-flex items-center gap-1 font-label text-label-sm text-cerulean-strong">
                  <Snowflake size={13} aria-hidden="true" />
                  <span>Insulated 2°C–8°C Gel-Pack Pickup</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-label text-label-md font-semibold text-ink-charcoal">
            Branch Counter Status
          </span>
          {branches.map((br) => {
            const isOut = medicine.stockStatus === STOCK_STATUS.OUT_OF_STOCK;
            const statusText = isOut
              ? '24h C&F Procurement'
              : br.isPrimary
                ? 'Ready at Counter'
                : 'Same-Day Transfer';
            return (
              <div
                key={br.branchId}
                className="p-3.5 rounded-lg border border-border-architectural bg-card-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-label text-label-md font-semibold text-ink-charcoal">
                    {br.shortName || br.name}
                  </p>
                  <p className="font-body text-body-sm text-muted-slate mt-0.5">{br.address}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={isOut ? 'stone' : br.isPrimary ? 'primary' : 'amber'}>
                    {statusText}
                  </Badge>
                  <a
                    href={`tel:${(br.phone || '+911140829100').replace(/\s+/g, '')}`}
                    aria-label={`Call ${br.shortName}`}
                    className="w-8 h-8 rounded border border-border-architectural bg-stone-surface hover:bg-primary-tint text-ink-charcoal inline-flex items-center justify-center transition-colors"
                  >
                    <Phone size={14} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-body-sm text-muted-slate pt-2 border-t border-border-architectural">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={14} className="text-primary shrink-0" aria-hidden="true" />
            <span>Need pickup directions?</span>
          </span>
          <Link
            to={PUBLIC_ROUTES.LOCATION}
            onClick={onClose}
            className="font-label text-label-md text-primary hover:underline"
          >
            View Store Location
          </Link>
        </div>
      </div>
    </Modal>
  );
}
