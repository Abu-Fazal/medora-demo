import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { getTodayHoursSummary } from '../../../core/utils/formatters';
import { storeService } from '../../../services';
import {
  CardReveal,
  CropTextReveal,
  CubertoButton,
  MOTION_EASE,
  MOTION_SPRING
} from '../../../shared/animations';
import { Badge, Button, Input, Modal } from '../../../shared/ui';

const CHANNELS = [
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'call', label: 'Call Desk' },
  { key: 'visit', label: 'Store Visit' }
];

export default function RxCtaBannerSection({ copy, branch }) {
  const [activeChannel, setActiveChannel] = useState('whatsapp');
  const [modalOpen, setModalOpen] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [formState, setFormState] = useState({
    fullName: '',
    phone: '',
    medicineQuery: '',
    rxFileName: ''
  });

  const phoneDisplay = branch?.phone || '+91 11 4082 9100';
  const whatsappDisplay = branch?.whatsapp || '+91 98110 42910';
  const telHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const todayHours = getTodayHoursSummary(branch);

  const handleSubmitRx = (e) => {
    e.preventDefault();
    if (!formState.fullName.trim() || !formState.phone.trim()) {
      toast.error('Please enter your name and mobile number.');
      return;
    }
    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: formState.fullName.trim(),
      contact: formState.phone.trim(),
      topic: 'Priority Rx / Stock Check',
      medicineName: formState.medicineQuery.trim(),
      message: formState.medicineQuery.trim() || 'Prescription verification requested',
      rxFileName: formState.rxFileName || ''
    });
    if (res.ok) {
      setSubmittedRef(res.data.inquiryId);
      toast.success('Priority prescription request logged with Medora Counter.');
    }
  };

  const resetAndClose = () => {
    setModalOpen(false);
    setSubmittedRef('');
    setFormState({ fullName: '', phone: '', medicineQuery: '', rxFileName: '' });
  };

  return (
    <section
      id="rx-banner"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20"
    >
      <CardReveal y={56} duration={1.65}>
        <div className="bg-accent-terracotta rounded-xl p-4 sm:p-6 lg:p-8 border border-border-architectural">
          <div className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-3 min-w-0">
              <Badge variant="terracotta" className="self-start">
                Priority Dispensing Desk
              </Badge>
              <CropTextReveal
                as="h2"
                variant="heading"
                text={copy?.heading || 'Need a medicine urgently or checking rare stock?'}
                accentPhrase="checking rare stock?"
                accentClassName="text-primary"
                className="font-display text-[24px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[38px] leading-[1.2] text-ink-charcoal"
              />
              <CropTextReveal
                as="p"
                variant="paragraph"
                delay={0.16}
                text={
                  copy?.subheading ||
                  'Share your prescription or salt name directly with our counter team for immediate batch confirmation and 45-minute South Delhi dispatch.'
                }
                className="font-body text-body-md text-muted-slate leading-relaxed"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col gap-4 min-w-0">
              {/* Animated Channel Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Inquiry channel"
                className="grid grid-cols-3 gap-1 bg-stone-surface p-1 rounded-lg border border-border-architectural"
              >
                {CHANNELS.map((ch) => {
                  const isActive = activeChannel === ch.key;
                  return (
                    <button
                      key={ch.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveChannel(ch.key)}
                      className={`relative py-2 px-1.5 sm:px-3 rounded font-label text-[12px] sm:text-label-md transition-colors duration-state-change cursor-pointer border-0 bg-transparent whitespace-nowrap ${
                        isActive
                          ? 'text-ink-charcoal font-semibold'
                          : 'text-muted-slate hover:text-ink-charcoal'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="rx-channel-pill"
                          transition={MOTION_SPRING}
                          className="absolute inset-0 rounded bg-card-surface border border-border-architectural"
                        />
                      )}
                      <span className="relative z-10">{ch.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Channel Panel */}
              <AnimatePresence mode="wait">
                {activeChannel === 'whatsapp' && (
                  <motion.div
                    key="whatsapp"
                    role="tabpanel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: MOTION_EASE }}
                    className="bg-stone-surface border border-border-architectural rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-headline-sm text-ink-charcoal leading-snug">
                        Send Rx Photo on WhatsApp
                      </p>
                      <p className="font-body text-body-sm text-muted-slate tabular-nums mt-1">
                        {whatsappDisplay} · Avg. reply in 4 mins
                      </p>
                    </div>
                    <CubertoButton
                      type="button"
                      variant="primary"
                      onClick={() => setModalOpen(true)}
                      icon={<MessageCircle size={15} aria-hidden="true" />}
                      trailingIcon={<ArrowRight size={15} aria-hidden="true" />}
                      className="w-full sm:w-auto px-5 py-2.5 text-label-md shrink-0"
                    >
                      Message Counter
                    </CubertoButton>
                  </motion.div>
                )}

                {activeChannel === 'call' && (
                  <motion.div
                    key="call"
                    role="tabpanel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: MOTION_EASE }}
                    className="bg-stone-surface border border-border-architectural rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-headline-sm text-ink-charcoal leading-snug">
                        Speak to Pharmacist Desk
                      </p>
                      <p className="font-body text-body-sm text-muted-slate tabular-nums mt-1">
                        {phoneDisplay} · {todayHours}
                      </p>
                    </div>
                    <CubertoButton
                      as="a"
                      href={telHref}
                      variant="primary"
                      data-cursor="CALL"
                      trailingIcon={<Phone size={15} aria-hidden="true" />}
                      className="w-full sm:w-auto px-5 py-2.5 text-label-md shrink-0"
                    >
                      Call Now
                    </CubertoButton>
                  </motion.div>
                )}

                {activeChannel === 'visit' && (
                  <motion.div
                    key="visit"
                    role="tabpanel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: MOTION_EASE }}
                    className="bg-stone-surface border border-border-architectural rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-headline-sm text-ink-charcoal leading-snug">
                        {branch?.shortName || 'Greater Kailash Part II'} Counter
                      </p>
                      <p className="font-body text-body-sm text-muted-slate mt-1">
                        {branch?.address || 'M-14, Ground Floor, Greater Kailash Part II'},{' '}
                        {branch?.cityStatePin || 'New Delhi 110048'}
                      </p>
                    </div>
                    <CubertoButton
                      as={Link}
                      to={PUBLIC_ROUTES.LOCATION}
                      variant="primary"
                      trailingIcon={<MapPin size={15} aria-hidden="true" />}
                      className="w-full sm:w-auto px-5 py-2.5 text-label-md shrink-0"
                    >
                      Get Directions
                    </CubertoButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </CardReveal>

      {/* Interactive Prescription / Rare Stock Inquiry Modal */}
      <Modal
        open={modalOpen}
        onClose={resetAndClose}
        title="Priority Prescription & Stock Inquiry"
        description={`Direct desk queue for ${branch?.shortName || 'Greater Kailash II'} · WhatsApp ${whatsappDisplay}`}
      >
        {submittedRef ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <span className="w-12 h-12 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
              <CheckCircle2 size={24} />
            </span>
            <div>
              <h3 className="font-display text-headline-sm text-ink-charcoal">
                Prescription Request Logged
              </h3>
              <p className="font-body text-body-sm text-muted-slate mt-1">
                Reference <strong className="tabular-nums text-ink-charcoal">{submittedRef}</strong>{' '}
                has been queued for Dr. Rajesh Verma&apos;s dispensing counter. Average confirmation
                time is 4 minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="primary" onClick={resetAndClose}>
                Done
              </Button>
              <Button
                as={Link}
                to={PUBLIC_ROUTES.CONTACT}
                variant="secondary"
                onClick={resetAndClose}
              >
                Open Full Contact Desk
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitRx} className="flex flex-col gap-4">
            <Input
              id="rx-name"
              label="Patient or Attendant Name"
              placeholder="e.g. Ananya Sharma"
              value={formState.fullName}
              onChange={(e) => setFormState((s) => ({ ...s, fullName: e.target.value }))}
              required
            />
            <Input
              id="rx-phone"
              label="WhatsApp / Mobile Number"
              placeholder="+91 98110 XXXXX"
              tabular
              value={formState.phone}
              onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
              required
            />
            <Input
              id="rx-notes"
              label="Medicine / Salt Name or Refill Notes"
              placeholder="e.g. Augmentin 625 Duo (1 strip) or Lantus SoloStar Pen"
              multiline
              rows={3}
              value={formState.medicineQuery}
              onChange={(e) => setFormState((s) => ({ ...s, medicineQuery: e.target.value }))}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rx-upload" className="font-label text-label-md text-ink-charcoal">
                Attach Prescription Photo / PDF (Optional)
              </label>
              <input
                id="rx-upload"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setFormState((s) => ({ ...s, rxFileName: file ? file.name : '' }));
                }}
                className="w-full text-[13px] text-muted-slate file:mr-3 file:py-2 file:px-3 file:rounded file:border file:border-border-architectural file:bg-stone-surface file:text-ink-charcoal file:font-label file:cursor-pointer"
              />
              {formState.rxFileName && (
                <span className="font-label text-label-sm text-primary">
                  Selected: {formState.rxFileName}
                </span>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
              <Button variant="secondary" onClick={resetAndClose}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Send to Counter Desk
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
