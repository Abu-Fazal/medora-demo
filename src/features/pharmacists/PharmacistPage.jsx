import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BadgeCheck } from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { pharmacistService, storeService } from '../../services';
import { CardReveal, CropTextReveal, PageTransition } from '../../shared/animations';
import ChiefPharmacistCard from './components/ChiefPharmacistCard';
import DutyPharmacistsGrid from './components/DutyPharmacistsGrid';
import PharmacistRosterSection from './components/PharmacistRosterSection';

export default function PharmacistPage() {
  const [copiedReg, setCopiedReg] = useState('');

  const allPublicStaff = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.listPublic()
  );
  const chief = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.getPrimaryPharmacist()
  );
  const rosterMatrix = useServiceData([ENTITIES.PHARMACISTS], () =>
    pharmacistService.getWeeklyRosterMatrix()
  );
  const branch = useServiceData([ENTITIES.BRANCHES, ENTITIES.SETTINGS], () =>
    storeService.getActiveBranch()
  );

  const supportingStaff = allPublicStaff.filter(
    (p) => !chief || p.pharmacistId !== chief.pharmacistId
  );

  const handleCopyReg = async (regNo) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(regNo);
      }
    } catch {
      // Safe fallback in restricted browsers
    }
    setCopiedReg(regNo);
    toast.success(`Copied ${regNo}`);
    setTimeout(() => {
      setCopiedReg((curr) => (curr === regNo ? '' : curr));
    }, 2200);
  };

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
              <span className="text-ink-charcoal font-medium">Pharmacist Details</span>
            </nav>
          </div>
        </div>

        {/* 1. Page Hero */}
        <section
          id="pharmacists-hero"
          className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pt-8 sm:pt-12 pb-8"
        >
          <div className="flex flex-col items-start gap-4 max-w-3xl">
            <CardReveal immediate delay={0} y={18} duration={1.1}>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-tint border border-primary/20 font-label text-label-sm">
                <BadgeCheck size={15} className="text-primary shrink-0" aria-hidden="true" />
                <span>Delhi State Pharmacy Council Registered</span>
              </span>
            </CardReveal>

            <CropTextReveal
              as="h1"
              variant="heading"
              immediate
              delay={0.05}
              text="Meet Our Registered Pharmacists"
              accentPhrase="Registered Pharmacists"
              accentClassName="text-primary"
              className="font-display text-[30px] sm:text-[40px] md:text-[44px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] leading-[1.16] font-extrabold tracking-[-0.025em] text-ink-charcoal break-words"
            />

            <CropTextReveal
              as="p"
              variant="paragraph"
              immediate
              delay={0.2}
              text="Every prescription at Medora is reviewed, cross-checked for drug interactions, and dispensed directly under the supervision of a state-registered pharmacist on duty."
              className="font-body text-[15px] sm:text-body-lg text-muted-slate leading-relaxed max-w-[60ch]"
            />
          </div>
        </section>

        {/* 2. Featured Chief Pharmacist Split Card */}
        <ChiefPharmacistCard
          pharmacist={chief}
          branch={branch}
          onCopyReg={handleCopyReg}
          copiedReg={copiedReg}
        />

        {/* 3. Supporting Duty & Cold-Chain Pharmacists Grid */}
        <DutyPharmacistsGrid
          staff={supportingStaff}
          onCopyReg={handleCopyReg}
          copiedReg={copiedReg}
        />

        {/* 4. Consultation Scope Policy Banner + Live Weekly Duty Roster */}
        <PharmacistRosterSection matrix={rosterMatrix} staff={allPublicStaff} />
      </div>
    </PageTransition>
  );
}
