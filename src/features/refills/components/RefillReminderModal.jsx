import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageCircle, Phone, Send } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { buildRefillReminderMessage } from '../../../services/patientCare.service';
import { Badge, Button, Modal } from '../../../shared/ui';

function cleanDigits(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

export default function RefillReminderModal({ record, onClose, onLogReminder }) {
  const [channel, setChannel] = useState('WHATSAPP');
  const [message, setMessage] = useState('');
  const [staffNote, setStaffNote] = useState('');

  useEffect(() => {
    if (!record) return;
    setChannel('WHATSAPP');
    setMessage(buildRefillReminderMessage(record));
    setStaffNote(record.staffNote || '');
  }, [record]);

  if (!record) return null;

  const digits = cleanDigits(record.phone);
  const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  const telHref = `tel:+${digits}`;

  const handleSendPortalOnly = () => {
    onLogReminder(record.refillId, { channel, message, staffNote });
    toast.success(`Reminder logged & sent to ${record.customerName}'s Patient Portal.`);
    onClose();
  };

  const handleSendWhatsApp = () => {
    onLogReminder(record.refillId, { channel: 'WHATSAPP', message, staffNote });
    toast.success(`WhatsApp reminder opened & logged for ${record.customerName}.`);
    window.open(waHref, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleCallNow = () => {
    onLogReminder(record.refillId, { channel: 'CALL', message, staffNote });
    toast.success(`Call logged for ${record.customerName} (${record.phone}).`);
    window.location.href = telHref;
    onClose();
  };

  return (
    <Modal
      open={Boolean(record)}
      onClose={onClose}
      title={`Send Refill Reminder · ${record.customerName}`}
      description={`${record.medicineName} · Ends ${formatDateDDMMMYYYY(record.endDate)} (${record.urgencyLabel})`}
      maxWidth={560}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={handleCallNow}>
            <Phone size={14} className="text-primary" aria-hidden="true" />
            <span>Call &amp; Log</span>
          </Button>
          <Button variant="primary" onClick={handleSendPortalOnly}>
            <Send size={14} aria-hidden="true" />
            <span>Send Portal Alert</span>
          </Button>
          <Button variant="accent" onClick={handleSendWhatsApp}>
            <MessageCircle size={14} aria-hidden="true" />
            <span>Send WhatsApp</span>
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Summary Strip */}
        <div className="rounded-lg bg-page-canvas border border-border-architectural p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 font-label text-[12px] tabular-nums">
          <div>
            <span className="text-muted-slate block text-[11px]">Phone</span>
            <strong className="text-ink-charcoal">{record.phone}</strong>
          </div>
          <div>
            <span className="text-muted-slate block text-[11px]">Taken On</span>
            <strong className="text-ink-charcoal">{formatDateDDMMMYYYY(record.purchaseDate)}</strong>
          </div>
          <div>
            <span className="text-muted-slate block text-[11px]">Course</span>
            <strong className="text-ink-charcoal">{record.durationDays} Days</strong>
          </div>
          <div>
            <span className="text-muted-slate block text-[11px]">Visit Due</span>
            <strong className="text-primary">{formatDateDDMMMYYYY(record.nextVisitDate)}</strong>
          </div>
        </div>

        {/* Channel Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-sm font-medium text-ink-charcoal mr-1">
            Channel:
          </span>
          {['WHATSAPP', 'SMS', 'CALL', 'PORTAL'].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={`px-2.5 py-1 rounded-full border font-label text-[11px] font-semibold cursor-pointer transition-colors ${
                channel === ch
                  ? 'bg-forest-pine text-on-forest-pine border-forest-pine'
                  : 'bg-stone-surface text-ink-charcoal border-border-architectural hover:bg-primary-tint'
              }`}
            >
              {ch}
            </button>
          ))}
          {record.reminderSent && (
            <Badge variant="primary" className="ml-auto">
              Previously Reminded
            </Badge>
          )}
        </div>

        {/* Message Editor */}
        <div>
          <label
            htmlFor="rem-message"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Customer Message (WhatsApp / SMS / Patient Portal Alert)
          </label>
          <textarea
            id="rem-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        {/* Internal Staff Note */}
        <div>
          <label
            htmlFor="rem-staff-note"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Internal Counter Note (Optional)
          </label>
          <input
            id="rem-staff-note"
            type="text"
            value={staffNote}
            onChange={(e) => setStaffNote(e.target.value)}
            placeholder="e.g. Patient asked to keep 2 strips ready for 6 PM pickup"
            className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>
      </div>
    </Modal>
  );
}
