import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  QrCode,
  Thermometer
} from 'lucide-react';
import { storeService } from '../../../services';
import {
  CardReveal,
  CropTextReveal,
  CubertoButton,
  ScrollStaggerGroup
} from '../../../shared/animations';
import { Button, Input, Modal } from '../../../shared/ui';

export default function ColdChainAuditSection({ branch }) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reportRef, setReportRef] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    issueType: 'Packaging / Batch Query',
    details: ''
  });

  const fridges = branch?.coldChainFridges || [];
  const fridgeSummary =
    fridges.length > 0
      ? fridges.map((f) => `${f.name}: ${f.tempC}°C (${f.status})`).join(' · ')
      : 'Fridge 1: 4.1°C (OK) · Fridge 2: 3.8°C (OK)';

  const handleClose = () => {
    setReportOpen(false);
    setReportRef('');
    setForm({ fullName: '', phone: '', issueType: 'Packaging / Batch Query', details: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.details.trim()) {
      toast.error('Please fill name, phone, and compliance concern details.');
      return;
    }
    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: form.fullName.trim(),
      contact: form.phone.trim(),
      topic: `Compliance Report: ${form.issueType}`,
      message: form.details.trim()
    });
    if (res.ok) {
      setReportRef(res.data.inquiryId);
      toast.success('Compliance report logged directly with Dr. Rajesh Verma.');
    }
  };

  return (
    <section
      id="report-compliance"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20 flex flex-col gap-8"
    >
      {/* 3-Card Cold-Chain & Anti-Counterfeit Audit Strip */}
      <ScrollStaggerGroup
        selector=".audit-card"
        y={52}
        duration={1.55}
        stagger={0.1}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
      >
        <div className="audit-card cb-bento-card group bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-6 flex flex-col gap-2.5">
          <QrCode
            size={22}
            className="text-primary transition-transform duration-500 ease-out group-hover:scale-110"
            aria-hidden="true"
          />
          <h3 className="font-display text-headline-sm text-ink-charcoal">Batch Traceability</h3>
          <p className="font-body text-body-sm text-muted-slate leading-relaxed">
            Every GST bill prints manufacturer batch number, HSN code, and exact expiry month for
            complete audit traceability.
          </p>
        </div>

        <div className="audit-card cb-bento-card group bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-6 flex flex-col gap-2.5">
          <Thermometer
            size={22}
            className="text-cerulean-blue transition-transform duration-500 ease-out group-hover:scale-110"
            aria-hidden="true"
          />
          <h3 className="font-display text-headline-sm text-ink-charcoal">
            Temperature Log Records
          </h3>
          <p className="font-body text-body-sm text-muted-slate leading-relaxed">
            2°C–8°C digital thermal logs archived for 24 months and available for patient
            inspection.
          </p>
          <span className="mt-auto pt-2 font-label text-[11px] text-cerulean-strong tabular-nums">
            Live Telemetry: {fridgeSummary}
          </span>
        </div>

        <div className="audit-card cb-bento-card group bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-6 flex flex-col gap-2.5">
          <Award
            size={22}
            className="text-amber-turmeric transition-transform duration-500 ease-out group-hover:scale-110"
            aria-hidden="true"
          />
          <h3 className="font-display text-headline-sm text-ink-charcoal">
            Authorized Stockist Certificate
          </h3>
          <p className="font-body text-body-sm text-muted-slate leading-relaxed">
            100% direct procurement from GSK, Sanofi, Cipla, Abbott, and Sun Pharma authorized
            C&amp;Fs.
          </p>
        </div>
      </ScrollStaggerGroup>

      {/* Terracotta Compliance Notice Callout */}
      <CardReveal y={52} duration={1.6}>
        <div className="bg-accent-terracotta rounded-xl p-4 sm:p-6 border border-border-architectural">
          <div className="bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-3.5 min-w-0">
              <AlertCircle
                size={22}
                className="text-accent-terracotta shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <CropTextReveal
                  as="h3"
                  variant="heading"
                  text="Notice a compliance issue? Report directly"
                  accentPhrase="Report directly"
                  accentClassName="text-primary"
                  className="font-display text-[20px] sm:text-headline-md text-ink-charcoal leading-snug"
                />
                <CropTextReveal
                  as="p"
                  variant="paragraph"
                  delay={0.14}
                  text={`Report any packaging anomaly, billing discrepancy, or cold-chain concern directly to our Compliance Officer (${branch?.complianceEmail || 'compliance@medorapharmacy.in'}).`}
                  className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed"
                />
              </div>
            </div>

            <CubertoButton
              type="button"
              variant="accent"
              onClick={() => setReportOpen(true)}
              trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
              className="w-full md:w-auto shrink-0 px-5 py-2.5 text-label-lg"
            >
              Submit Compliance Report
            </CubertoButton>
          </div>
        </div>
      </CardReveal>

      {/* Direct Compliance Officer Report Modal */}
      <Modal
        open={reportOpen}
        onClose={handleClose}
        title="Submit Direct Compliance Report"
        description={`Escalates immediately to ${branch?.complianceEmail || 'compliance@medorapharmacy.in'}`}
      >
        {reportRef ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <span className="w-12 h-12 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
              <CheckCircle2 size={24} />
            </span>
            <div>
              <h3 className="font-display text-headline-sm text-ink-charcoal">
                Compliance Ticket Logged
              </h3>
              <p className="font-body text-body-sm text-muted-slate mt-1">
                Reference <strong className="tabular-nums text-ink-charcoal">{reportRef}</strong>{' '}
                has been recorded in the pharmacy audit log. Our Compliance Officer will contact you
                within 4 business hours.
              </p>
            </div>
            <Button variant="primary" onClick={handleClose}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="comp-name"
              label="Your Name"
              placeholder="e.g. Meera Krishnan"
              value={form.fullName}
              onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
              required
            />
            <Input
              id="comp-phone"
              label="Mobile / Email Contact"
              placeholder="+91 98110 XXXXX"
              tabular
              value={form.phone}
              onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="comp-type" className="font-label text-label-md text-ink-charcoal">
                Issue Category
              </label>
              <select
                id="comp-type"
                value={form.issueType}
                onChange={(e) => setForm((s) => ({ ...s, issueType: e.target.value }))}
                className="w-full min-h-[40px] py-2 px-3 rounded border border-border-architectural bg-card-surface text-ink-charcoal font-sans text-[14px] focus:outline-none focus:border-primary focus:shadow-focus"
              >
                <option>Packaging / Batch Query</option>
                <option>Cold-Chain Temperature Verification</option>
                <option>GST Invoice / MRP Discrepancy</option>
                <option>Schedule H Dispensing Feedback</option>
              </select>
            </div>
            <Input
              id="comp-details"
              label="Invoice / Batch Details & Description"
              placeholder="Describe the invoice number, product name, or concern..."
              multiline
              rows={3}
              value={form.details}
              onChange={(e) => setForm((s) => ({ ...s, details: e.target.value }))}
              required
            />
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Submit Report
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
