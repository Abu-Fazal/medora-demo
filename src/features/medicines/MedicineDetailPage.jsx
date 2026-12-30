import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Pill } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService, storeService } from '../../services';
import { PageTransition } from '../../shared/animations';
import { Button, EmptyState } from '../../shared/ui';
import ProductOverviewSplit from './components/ProductOverviewSplit';
import ClinicalSpecsTabs from './components/ClinicalSpecsTabs';
import RelatedMedicinesSection from './components/RelatedMedicinesSection';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [id]);

  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );
  const medicine = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.SETTINGS],
    () => medicineService.getPublicMedicineView(id)
  );
  const substitutes = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.SETTINGS],
    () => medicineService.getSubstitutes(id)
  );
  const allPublic = useServiceData(
    [ENTITIES.MEDICINES, ENTITIES.BATCHES, ENTITIES.PRICING, ENTITIES.SETTINGS],
    () => medicineService.listPublicMedicines()
  );

  // Pick 4 complementary related medicines (excluding current SKU & its exact-salt substitutes)
  const relatedMedicines = useMemo(() => {
    if (!medicine) return [];
    const excluded = new Set([medicine.medicineId, ...substitutes.map((s) => s.medicineId)]);
    const candidates = allPublic.filter((m) => !excluded.has(m.medicineId));
    const preferredIds = [
      'med_pand_pr',
      'med_dolo_650',
      'med_shelcal_500',
      'med_asthalin_inhaler',
      'med_accuchek_50'
    ];
    const prioritized = [
      ...candidates.filter((m) => preferredIds.includes(m.medicineId)),
      ...candidates.filter((m) => !preferredIds.includes(m.medicineId))
    ];
    return prioritized.slice(0, 4);
  }, [medicine, substitutes, allPublic]);

  const handleAskSubstitute = () => {
    setActiveTab('alternatives');
    const el = document.getElementById('clinical-specs');
    if (el) {
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -84 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!medicine) {
    return (
      <PageTransition>
        <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-16">
          <EmptyState
            icon={<Pill size={24} />}
            title="Medicine record not found"
            description="The requested SKU is unavailable or currently hidden from the public catalog."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button as={Link} to={PUBLIC_ROUTES.MEDICINES} variant="accent">
                  Browse Live Catalog
                </Button>
                <Button as={Link} to={PUBLIC_ROUTES.HOME} variant="secondary">
                  Return Home
                </Button>
              </div>
            }
          />
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div>
        {/* Breadcrumb Strip */}
        <div className="bg-stone-surface border-b border-border-architectural">
          <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-label text-label-sm text-muted-slate"
            >
              <Link to={PUBLIC_ROUTES.HOME} className="hover:text-primary transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to={PUBLIC_ROUTES.MEDICINES} className="hover:text-primary transition-colors">
                Medicines
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to={`${PUBLIC_ROUTES.MEDICINES}?category=${encodeURIComponent(medicine.categoryId)}`}
                className="hover:text-primary transition-colors"
              >
                {medicine.categoryName}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink-charcoal font-medium">{medicine.name}</span>
            </nav>
          </div>
        </div>

        {/* 1. Product Gallery + Clinical Details + Pickup/Dispatch Reserve */}
        <ProductOverviewSplit
          medicine={medicine}
          branch={branch}
          hasSubstitutes={substitutes.length > 0}
          onAskSubstitute={handleAskSubstitute}
        />

        {/* 2. Motion layoutId Underline Tabs + 4 Info Callouts + Substitute Table */}
        <ClinicalSpecsTabs
          medicine={medicine}
          substitutes={substitutes}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* 3. Related Medicines Row */}
        <RelatedMedicinesSection items={relatedMedicines} />
      </div>
    </PageTransition>
  );
}
