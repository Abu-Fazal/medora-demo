import { useState } from 'react';
import toast from 'react-hot-toast';
import { Check, CheckCircle2, ClipboardCheck, Copy } from 'lucide-react';
import { storeService } from '../../../services';
import {
  CardReveal,
  ClipMediaReveal,
  CropTextReveal,
  CubertoButton
} from '../../../shared/animations';
import { Badge, Button, Input, Modal } from '../../../shared/ui';

const SPEC_VARIANTS = ['primary', 'amber', 'terracotta'];

export default function ChiefPharmacistCard({ pharmacist, branch, onCopyReg, copiedReg }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [reviewRef, setReviewRef] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    medicines: '',
    question: ''
  });

  if (!pharmacist) return null;

  const isCopied = copiedReg === pharmacist.regNo;
  const whatsappDisplay = branch?.whatsapp || '+91 98110 42910';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim()) {
      toast.error('Please enter your name and mobile number.');
      return;
    }
    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: form.fullName.trim(),
      contact: form.phone.trim(),
      topic: `Rx Review with ${pharmacist.name}`,
      medicineName: form.medicines.trim(),
      message: `${form.medicines.trim() ? `Medicines: ${form.medicines.trim()}. ` : ''}${form.question.trim() || 'Dosage and drug-interaction review requested.'}`
    });
    if (res.ok) {
      setReviewRef(res.data.inquiryId);
      setModalOpen(false);
      setForm({ fullName: '', phone: '', medicines: '', question: '' });
      toast.success(`Prescription review queued for ${pharmacist.name}.`);
    }
  };

  return (
    <section
      id="chief-pharmacist"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16"
    >
      <CardReveal immediate delay={0.12} y={48} duration={1.55}>
        <div className="bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Portrait */}
          <ClipMediaReveal
            src={pharmacist.photoUrl || '/images/pharmacist-verma.png'}
            fallbackSrc="/images/pharmacist-verma.png"
            alt={`${pharmacist.name}, Chief Pharmacist at Medora Apothecary`}
            immediate
            delay={0.16}
            parallaxSpeed={5}
            loading="eager"
            fetchPriority="high"
            data-cursor="CHIEF"
            className="lg:col-span-5 rounded-xl border border-border-architectural hover:border-primary/50 bg-stone-surface"
            mediaClassName="h-[290px] sm:h-[360px] lg:h-[390px]"
            imgClassName="object-top"
          >
            <div className="absolute top-4 left-4 z-10">
              <Badge
                variant={pharmacist.onDutyNow ? 'primary' : 'amber'}
                dot
                className="border border-primary/20"
              >
                {pharmacist.onDutyNow ? 'On Duty Today' : 'Next Shift Scheduled'}
              </Badge>
            </div>
          </ClipMediaReveal>

          {/* Right Details */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 min-w-0">
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cerulean">{pharmacist.qualification}</Badge>
                <Badge variant="stone" tabular>
                  Reg. No: {pharmacist.regNo}
                </Badge>
              </div>

              <CropTextReveal
                as="h2"
                variant="heading"
                immediate
                delay={0.22}
                text={pharmacist.name}
                className="font-display text-[26px] sm:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
              />
              <p className="font-body text-body-md text-muted-slate">
                {pharmacist.roleTitle || 'Chief Dispensing Pharmacist & Clinical Lead'}
              </p>
            </div>

          {/* Specialization Tags */}
          <div className="flex flex-wrap items-center gap-2">
            {(pharmacist.specializations || []).map((spec, idx) => (
              <Badge key={spec} variant={SPEC_VARIANTS[idx % SPEC_VARIANTS.length]}>
                {spec}
              </Badge>
            ))}
          </div>

          {/* Experience, Languages, Shift Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-stone-surface border border-border-architectural rounded-lg p-4">
            <div className="min-w-0">
              <span className="font-label text-label-sm text-muted-slate block">Experience</span>
              <span className="font-display text-headline-sm text-ink-charcoal tabular-nums block mt-0.5">
                {pharmacist.experienceYrs || 15}+ yrs
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-label text-label-sm text-muted-slate block">
                Languages Spoken
              </span>
              <span className="font-label text-label-md font-semibold text-ink-charcoal block mt-1">
                {(pharmacist.languages || ['Hindi', 'English']).join(', ')}
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-label text-label-sm text-muted-slate block">Counter Shift</span>
              <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums block mt-1">
                {pharmacist.shiftSummary || 'Mon-Sat: 9:00 AM - 5:00 PM'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <CubertoButton
              type="button"
              variant="accent"
              onClick={() => setModalOpen(true)}
              icon={<ClipboardCheck size={17} aria-hidden="true" />}
              className="w-full sm:w-auto px-5 py-3 text-label-lg"
            >
              Request Prescription Review
            </CubertoButton>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => onCopyReg?.(pharmacist.regNo)}
              className="w-full sm:w-auto"
            >
              {isCopied ? (
                <Check size={15} className="text-primary" aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              <span>{isCopied ? 'Reg. No. Copied' : 'Copy Reg. No.'}</span>
            </Button>
          </div>

          {reviewRef && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-primary-tint border border-primary/25 text-on-primary-tint font-body text-body-sm"
            >
              <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Desk notified under ref <strong className="tabular-nums">{reviewRef}</strong>. Bring
                your prescription to the counter or share on WhatsApp{' '}
                <strong className="tabular-nums">{whatsappDisplay}</strong>.
              </span>
            </div>
          )}
        </div>
      </div>
      </CardReveal>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Request Prescription Review — ${pharmacist.name}`}
        description="Free dosage verification, cold-chain instructions, and drug-interaction check"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            id="rev-name"
            label="Patient or Attendant Name"
            placeholder="e.g. Sunita Khanna"
            value={form.fullName}
            onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
            required
          />
          <Input
            id="rev-phone"
            label="Mobile / WhatsApp Number"
            placeholder="+91 98110 XXXXX"
            tabular
            value={form.phone}
            onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
            required
          />
          <Input
            id="rev-meds"
            label="Current Prescribed Medicines (Optional)"
            placeholder="e.g. Augmentin 625, Telma 40, Lantus SoloStar..."
            value={form.medicines}
            onChange={(e) => setForm((s) => ({ ...s, medicines: e.target.value }))}
          />
          <Input
            id="rev-q"
            label="Question for the Pharmacist"
            placeholder="e.g. Timing gap between thyroid tablet and calcium supplement..."
            multiline
            rows={3}
            value={form.question}
            onChange={(e) => setForm((s) => ({ ...s, question: e.target.value }))}
          />
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Submit Review Request
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
