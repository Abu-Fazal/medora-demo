import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Copy, ExternalLink } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { CardReveal, CropTextReveal } from '../../../shared/animations';
import { Badge, Button, DataTable, Modal } from '../../../shared/ui';

export default function VerificationLedgerTable({ licences = [], branch }) {
  const [portalRow, setPortalRow] = useState(null);

  const rows = useMemo(() => {
    const base = licences.map((lic) => ({
      id: lic.licenceId,
      authority: lic.authority,
      docType: lic.title,
      number: lic.number,
      validity: `${formatDateDDMMMYYYY(lic.issuedOn)} – ${formatDateDDMMMYYYY(lic.validUntil)}`,
      status: lic.coldChainVerified
        ? 'Cold-Chain Active'
        : lic.status === 'EXPIRED'
          ? 'Expired'
          : lic.status === 'RENEW_SOON'
            ? 'Renewal In Progress'
            : 'Verified Active',
      badgeVariant: lic.coldChainVerified
        ? 'cerulean'
        : lic.status === 'EXPIRED'
          ? 'terracotta'
          : lic.status === 'RENEW_SOON'
            ? 'amber'
            : 'primary',
      portalName:
        lic.formType === 'GST'
          ? 'GST Portal (services.gst.gov.in)'
          : 'Drugs Control Dept., Govt. of NCT Delhi (xlnindia.gov.in)'
    }));

    if (branch?.fssai) {
      base.push({
        id: 'fssai_row',
        authority: 'FSSAI Central Licensing',
        docType: 'Health Supplements & Infant Nutrition',
        number: branch.fssai,
        validity: 'Valid thru Mar 2028',
        status: 'Verified Active',
        badgeVariant: 'primary',
        portalName: 'FoSCoS FSSAI Public Search (foscos.fssai.gov.in)'
      });
    }
    return base;
  }, [licences, branch?.fssai]);

  const handleCopyNumber = async (num) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(num);
      }
    } catch {
      // Safe fallback
    }
    toast.success(`Copied ${num} for portal verification`);
  };

  const columns = [
    {
      key: 'authority',
      header: 'Regulatory Body',
      render: (row) => (
        <span className="font-label text-label-md font-semibold text-ink-charcoal block min-w-[180px]">
          {row.authority}
        </span>
      )
    },
    {
      key: 'docType',
      header: 'Document Type',
      render: (row) => (
        <span className="font-body text-body-sm text-muted-slate block min-w-[180px]">
          {row.docType}
        </span>
      )
    },
    {
      key: 'number',
      header: 'Registration Number',
      tabular: true,
      render: (row) => (
        <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums whitespace-nowrap">
          {row.number}
        </span>
      )
    },
    {
      key: 'validity',
      header: 'Validity Period',
      tabular: true,
      render: (row) => (
        <span className="font-body text-body-sm text-muted-slate tabular-nums whitespace-nowrap">
          {row.validity}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Verification Status',
      render: (row) => <Badge variant={row.badgeVariant}>{row.status}</Badge>
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setPortalRow(row)}
          className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline bg-transparent border-0 cursor-pointer whitespace-nowrap"
        >
          <span>Verify Portal Link</span>
          <ExternalLink size={12} aria-hidden="true" />
        </button>
      )
    }
  ];

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16">
      <div className="mb-6">
        <CropTextReveal
          as="h2"
          variant="heading"
          text="Compliance Verification Ledger"
          className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
        />
        <CropTextReveal
          as="p"
          variant="paragraph"
          delay={0.14}
          text="Complete registry of state and central statutory filings synced live from Medora's compliance vault."
          className="font-body text-body-md text-muted-slate mt-1.5"
        />
      </div>

      <CardReveal y={36} duration={1.35}>
        <DataTable columns={columns} rows={rows} rowKey="id" />
      </CardReveal>

      <Modal
        open={Boolean(portalRow)}
        onClose={() => setPortalRow(null)}
        title="Official Portal Cross-Verification"
        description={portalRow?.docType || ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPortalRow(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (portalRow?.number) handleCopyNumber(portalRow.number);
              }}
            >
              <Copy size={15} aria-hidden="true" />
              <span>Copy Registration ID</span>
            </Button>
          </>
        }
      >
        {portalRow && (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-lg bg-stone-surface border border-border-architectural flex flex-col gap-2">
              <span className="font-label text-label-sm text-muted-slate">Registration ID</span>
              <span className="font-display text-[18px] font-bold text-ink-charcoal tabular-nums break-words">
                {portalRow.number}
              </span>
              <span className="font-body text-body-sm text-muted-slate">
                Portal: <strong className="text-ink-charcoal">{portalRow.portalName}</strong>
              </span>
            </div>
            <p className="font-body text-body-sm text-muted-slate leading-relaxed">
              Copy the registration number above and enter it under the Delhi South Zone public
              pharmacy licence verification lookup to confirm active status, licensed pharmacist
              assignment, and valid premises address.
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}
