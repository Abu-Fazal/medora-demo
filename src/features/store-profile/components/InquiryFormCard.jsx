import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, FileUp, Send, ShieldCheck, X } from 'lucide-react';
import { formatBytes } from '../../../core/utils/formatters';
import { isValidEmail, isValidPhone } from '../../../core/utils/validators';
import { storeService } from '../../../services';
import { CardReveal, CropTextReveal, CubertoButton } from '../../../shared/animations';
import { Input } from '../../../shared/ui';

const TOPICS = [
  'Stock Check',
  'Prescription Refill',
  'Pharmacist Query',
  'Feedback / Complaint'
];

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.pdf'];

export default function InquiryFormCard({ branch }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [fullName, setFullName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [message, setMessage] = useState('');
  const [rxFile, setRxFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [submittedRef, setSubmittedRef] = useState('');

  const validateAndAttachFile = (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTS.some((ext) => lower.endsWith(ext));
    if (!hasAllowedExt) {
      setErrors((prev) => ({
        ...prev,
        rxFile: 'Only JPG, PNG, or PDF prescription files are accepted.'
      }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        rxFile: 'File exceeds the 10 MB upload limit.'
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, rxFile: '' }));
    setRxFile({ name: file.name, size: file.size });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) validateAndAttachFile(file);
  };

  const validateForm = () => {
    const next = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const cleanContact = contactInfo.trim();
    if (!cleanContact) {
      next.contactInfo = 'Please provide a valid mobile number or email address.';
    } else if (!isValidPhone(cleanContact) && !isValidEmail(cleanContact)) {
      next.contactInfo = 'Enter a valid 10-digit phone number (+91...) or email address.';
    }
    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please include at least 10 characters describing your requirement.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted fields before sending.');
      return;
    }

    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: fullName.trim(),
      contact: contactInfo.trim(),
      topic,
      medicineName: medicineName.trim(),
      message: message.trim(),
      rxFileName: rxFile?.name || ''
    });

    if (res.ok) {
      setSubmittedRef(res.data.inquiryId);
      toast.success('Inquiry sent to Medora Pharmacy Desk.');
      setFullName('');
      setContactInfo('');
      setMedicineName('');
      setMessage('');
      setRxFile(null);
      setErrors({});
    }
  };

  return (
    <CardReveal y={48} duration={1.55}>
      <div className="bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 lg:p-8 min-w-0">
        <div className="pb-5 border-b border-border-architectural mb-6">
          <CropTextReveal
            as="h2"
            text="Send a Pharmacy Inquiry"
            accentPhrase="Pharmacy Inquiry"
            accentClassName="text-primary"
            className="font-display text-[24px] sm:text-headline-lg-mobile lg:text-headline-lg text-ink-charcoal leading-tight"
          />
          <CropTextReveal
            as="p"
            variant="paragraph"
            delay={0.12}
            text="Select a topic below so your request routes straight to the right pharmacist."
            className="font-body text-body-md text-muted-slate mt-1.5"
          />
        </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 sm:gap-6">
        {/* Topic Selector Chips */}
        <div>
          <span className="font-label text-label-md text-ink-charcoal block mb-2.5">
            Inquiry Topic
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Inquiry Topic">
            {TOPICS.map((item) => {
              const isSelected = topic === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setTopic(item)}
                  className={`px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border-architectural bg-stone-surface text-ink-charcoal hover:bg-primary-tint'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Name + Phone/Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="contact-full-name"
            label="Full Name *"
            placeholder="e.g., Rohan Malhotra"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
            }}
            error={errors.fullName}
            required
          />
          <Input
            id="contact-info"
            label="Phone or Email *"
            placeholder="+91 98110 XXXXX or email"
            tabular
            value={contactInfo}
            onChange={(e) => {
              setContactInfo(e.target.value);
              if (errors.contactInfo) setErrors((prev) => ({ ...prev, contactInfo: '' }));
            }}
            error={errors.contactInfo}
            required
          />
        </div>

        {/* Optional Medicine Name */}
        <Input
          id="contact-medicine"
          label="Medicine Name / Salt (Optional)"
          placeholder="e.g., Augmentin 625 Duo or Lantus SoloStar Pen"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
        />

        {/* Message Textarea */}
        <Input
          id="contact-message"
          label="Message *"
          multiline
          rows={4}
          placeholder="Share pack quantity, preferred pickup/delivery window, or clinical question..."
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
          }}
          error={errors.message}
          required
        />

        {/* Interactive Rx Drag-and-Drop / File Dropzone */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-ink-charcoal">
            Upload Prescription (Optional for Schedule H / H1)
          </span>
          <label
            htmlFor="contact-rx-upload"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-dashed rounded-lg p-4 sm:p-5 cursor-pointer transition-colors duration-state-change ${
              isDragging
                ? 'border-primary bg-primary-tint'
                : 'border-primary/70 bg-primary-tint/40 hover:bg-primary-tint/70'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-lg bg-card-surface border border-border-architectural flex items-center justify-center shrink-0">
                <FileUp size={18} className="text-primary" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="font-label text-label-md font-semibold text-ink-charcoal block break-words">
                  {rxFile
                    ? `Attached: ${rxFile.name} (${formatBytes(rxFile.size)})`
                    : 'Drop prescription image or PDF here, or click to browse'}
                </span>
                <span className="font-body text-body-sm text-muted-slate block mt-0.5">
                  Accepted: JPG, PNG, PDF up to 10 MB · Reviewed by R.Ph. only
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {rxFile && (
                <button
                  type="button"
                  aria-label="Remove attached prescription"
                  onClick={(e) => {
                    e.preventDefault();
                    setRxFile(null);
                  }}
                  className="p-1.5 rounded bg-card-surface border border-border-architectural text-muted-slate hover:text-ink-charcoal cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
              <span className="px-3.5 py-1.5 rounded bg-card-surface border border-border-architectural font-label text-label-sm text-ink-charcoal">
                {rxFile ? 'Change File' : 'Select File'}
              </span>
            </div>

            <input
              id="contact-rx-upload"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              className="sr-only"
              onChange={(e) => validateAndAttachFile(e.target.files?.[0])}
            />
          </label>
          {errors.rxFile && (
            <span role="alert" className="font-label text-label-sm text-accent-terracotta-strong">
              {errors.rxFile}
            </span>
          )}
        </div>

        {/* Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border-architectural">
          <p className="font-body text-body-sm text-muted-slate flex items-start sm:items-center gap-2">
            <ShieldCheck size={16} className="text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>Schedule H/H1 orders require a valid doctor&apos;s prescription prior to dispatch.</span>
          </p>

          <CubertoButton
            type="submit"
            variant="accent"
            icon={<Send size={16} aria-hidden="true" />}
            className="w-full sm:w-auto shrink-0 px-6 py-3 text-label-lg"
          >
            Send Message
          </CubertoButton>
        </div>

        {/* Confirmation Banner */}
        {submittedRef && (
          <div
            role="status"
            className="rounded-lg bg-primary-tint border border-primary/30 p-4 flex items-start gap-2.5"
          >
            <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-body text-body-sm text-on-primary-tint leading-relaxed">
              Inquiry logged under ref <strong className="tabular-nums">{submittedRef}</strong> by
              the {branch?.shortName || 'GK-II'} Pharmacy Desk. Expect a call or WhatsApp update
              within 15 minutes.
            </span>
          </div>
        )}
      </form>
      </div>
    </CardReveal>
  );
}
