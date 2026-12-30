import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';
import { Button, Modal, Toggle } from '../../../../shared/ui';

function buildInitialForm(editing) {
  if (editing) {
    return {
      name: editing.name || '',
      roleTitle: editing.roleTitle || '',
      qualification: editing.qualification || 'B.Pharm',
      regNo: editing.regNo || '',
      council: editing.council || 'Delhi State Pharmacy Council',
      experienceYrs: editing.experienceYrs ?? 5,
      shiftSummary: editing.shiftSummary || 'Morning: 9:00 AM - 5:00 PM',
      languagesText: Array.isArray(editing.languages) ? editing.languages.join(', ') : 'English, Hindi',
      specializationsText: Array.isArray(editing.specializations)
        ? editing.specializations.join(', ')
        : 'Prescription Verification',
      photoUrl: editing.photoUrl || '/images/pharmacist-verma.png',
      certificateFile: editing.certificateFile || 'Pharmacy_Council_Reg.pdf',
      onDutyNow: Boolean(editing.onDutyNow),
      isPrimaryPublic: Boolean(editing.isPrimaryPublic),
      publicVisible: editing.publicVisible !== false
    };
  }

  return {
    name: '',
    roleTitle: 'Duty Dispensing Pharmacist',
    qualification: 'B.Pharm',
    regNo: 'DL/SPC/2026/',
    council: 'Delhi State Pharmacy Council',
    experienceYrs: 4,
    shiftSummary: 'Evening: 2:00 PM - 10:00 PM',
    languagesText: 'English, Hindi',
    specializationsText: 'Prescription Verification, Patient Counseling',
    photoUrl: '/images/pharmacist-nair.png',
    certificateFile: 'DPC_Reg_Certificate.pdf',
    onDutyNow: true,
    isPrimaryPublic: false,
    publicVisible: true
  };
}

export default function PharmacistFormModal({ open, editingPharmacist, onClose, onSave }) {
  const [form, setForm] = useState(() => buildInitialForm(editingPharmacist));

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(editingPharmacist));
    }
  }, [open, editingPharmacist]);

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a PNG, JPG, or WEBP portrait.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Portrait image must be under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result }));
        toast.success(`Portrait selected (${file.name})`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCertSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setForm((prev) => ({ ...prev, certificateFile: file.name }));
    toast.success(`Attached certificate: ${file.name}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.regNo.trim()) {
      toast.error('Please enter both Pharmacist Name and State Council Reg. No.');
      return;
    }

    const languages = form.languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const specializations = form.specializationsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      name: form.name.trim(),
      roleTitle: form.roleTitle.trim() || 'Registered Pharmacist',
      qualification: form.qualification.trim() || 'B.Pharm',
      regNo: form.regNo.trim(),
      council: form.council.trim() || 'Delhi State Pharmacy Council',
      experienceYrs: Math.max(0, Number(form.experienceYrs) || 0),
      shiftSummary: form.shiftSummary.trim(),
      languages: languages.length > 0 ? languages : ['English', 'Hindi'],
      specializations: specializations.length > 0 ? specializations : ['Prescription Verification'],
      photoUrl: form.photoUrl,
      certificateFile: form.certificateFile,
      onDutyNow: form.onDutyNow,
      isPrimaryPublic: form.isPrimaryPublic,
      publicVisible: form.isPrimaryPublic ? true : form.publicVisible
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingPharmacist ? `Edit ${editingPharmacist.name}` : 'Add Registered Pharmacist'}
      description="Changes save to localStorage and update the public /pharmacist profile & duty roster."
      maxWidth={680}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Photo Upload Row */}
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={form.photoUrl || '/images/pharmacist-verma.png'}
              onError={(e) => {
                e.currentTarget.src = '/images/pharmacist-verma.png';
              }}
              alt="Pharmacist portrait preview"
              className="w-14 h-14 rounded-lg object-cover border border-border-architectural shrink-0"
            />
            <div className="min-w-0">
              <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                Staff Portrait Photograph
              </span>
              <span className="font-body text-[12px] text-muted-slate block">
                Displayed on public /pharmacist card (PNG/JPG, max 1.5 MB)
              </span>
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-page-canvas font-label text-label-sm font-semibold text-primary cursor-pointer shrink-0">
            <Upload size={14} aria-hidden="true" />
            <span>Upload Photo</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ph-name"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Full Name *
            </label>
            <input
              id="ph-name"
              type="text"
              required
              placeholder="e.g. Dr. Meenakshi Rao"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-regno"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              State Council Reg. No. *
            </label>
            <input
              id="ph-regno"
              type="text"
              required
              placeholder="e.g. DL/SPC/2021/18420"
              value={form.regNo}
              onChange={(e) => setForm((prev) => ({ ...prev, regNo: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-qual"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Qualification
            </label>
            <input
              id="ph-qual"
              type="text"
              placeholder="M.Pharm / B.Pharm / D.Pharm"
              value={form.qualification}
              onChange={(e) => setForm((prev) => ({ ...prev, qualification: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-role"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Role / Designation
            </label>
            <input
              id="ph-role"
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, roleTitle: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-shift"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Shift Timing Summary
            </label>
            <input
              id="ph-shift"
              type="text"
              placeholder="Morning: 9:00 AM - 5:00 PM"
              value={form.shiftSummary}
              onChange={(e) => setForm((prev) => ({ ...prev, shiftSummary: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-exp"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Clinical Experience (Years)
            </label>
            <input
              id="ph-exp"
              type="number"
              min="0"
              max="60"
              value={form.experienceYrs}
              onChange={(e) => setForm((prev) => ({ ...prev, experienceYrs: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ph-lang"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Languages (comma-separated)
            </label>
            <input
              id="ph-lang"
              type="text"
              value={form.languagesText}
              onChange={(e) => setForm((prev) => ({ ...prev, languagesText: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="ph-specs"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Clinical Specializations
            </label>
            <input
              id="ph-specs"
              type="text"
              value={form.specializationsText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, specializationsText: e.target.value }))
              }
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Registration Certificate Attachment */}
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
              Pharmacy Council Registration PDF
            </span>
            <span className="font-body text-[12px] text-muted-slate truncate block">
              {form.certificateFile}
            </span>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-page-canvas font-label text-label-sm font-semibold text-primary cursor-pointer shrink-0">
            <Upload size={13} aria-hidden="true" />
            <span>Attach PDF</span>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg"
              className="hidden"
              onChange={handleCertSelect}
            />
          </label>
        </div>

        {/* Status Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Toggle
            checked={form.onDutyNow}
            onChange={(val) => setForm((prev) => ({ ...prev, onDutyNow: val }))}
            label="Currently On Duty"
          />
          <Toggle
            checked={form.isPrimaryPublic}
            onChange={(val) =>
              setForm((prev) => ({
                ...prev,
                isPrimaryPublic: val,
                publicVisible: val ? true : prev.publicVisible
              }))
            }
            label="Primary Public Pharmacist"
          />
          <Toggle
            checked={form.publicVisible}
            disabled={form.isPrimaryPublic}
            onChange={(val) => setForm((prev) => ({ ...prev, publicVisible: val }))}
            label="Show on /pharmacist"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent">
            {editingPharmacist ? 'Save Staff Profile' : 'Add Registered Pharmacist'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
