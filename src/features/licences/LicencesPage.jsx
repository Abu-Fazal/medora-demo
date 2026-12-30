import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { licenceService, storeService } from '../../services';
import { PageTransition } from '../../shared/animations';
import LicenceHeroBanner from './components/LicenceHeroBanner';
import LicenceCardsGrid from './components/LicenceCardsGrid';
import LicencePdfModal from './components/LicencePdfModal';
import VerificationLedgerTable from './components/VerificationLedgerTable';
import ColdChainAuditSection from './components/ColdChainAuditSection';

export default function LicencesPage() {
  const [previewLicence, setPreviewLicence] = useState(null);

  const licences = useServiceData([ENTITIES.LICENCES], () => licenceService.listPublic());
  const summary = useServiceData([ENTITIES.LICENCES], () => licenceService.getSummary());
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  return (
    <PageTransition>
      <div>
        {/* Breadcrumb Strip */}
        <div className="bg-stone-surface border-b border-border-architectural">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">Licence Details</span>
            </nav>
          </div>
        </div>

        {/* 1. Dark Forest Pine Compliance Header Banner */}
        <LicenceHeroBanner licences={licences} summary={summary} />

        {/* 2. Form 20, 21, 20B/21B, GST/FSSAI Document Cards */}
        <LicenceCardsGrid
          licences={licences}
          branch={branch}
          onPreview={(lic) => setPreviewLicence(lic)}
        />

        {/* 3. Compliance Verification Ledger Table */}
        <VerificationLedgerTable licences={licences} branch={branch} />

        {/* 4. Cold-Chain Audit Strip + Terracotta Compliance Notice */}
        <ColdChainAuditSection branch={branch} />

        {/* Scanned Certificate PDF Preview Modal */}
        <LicencePdfModal
          licence={previewLicence}
          branch={branch}
          onClose={() => setPreviewLicence(null)}
        />
      </div>
    </PageTransition>
  );
}
