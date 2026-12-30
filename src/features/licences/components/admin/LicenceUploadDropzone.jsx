import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Upload } from 'lucide-react';

export function processUploadedLicenceFile(file, onSuccess) {
  if (!file) return;
  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

  if (!isImage && !isPdf) {
    toast.error('Upload a signed PDF, PNG, JPG, or WEBP licence document.');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast.error('Document must be under 10 MB.');
    return;
  }

  if (isImage && file.size <= 1.5 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = () => {
      onSuccess({
        documentName: file.name,
        documentPreviewUrl: typeof reader.result === 'string' ? reader.result : '',
        uploadedAt: new Date().toISOString()
      });
    };
    reader.readAsDataURL(file);
    return;
  }

  onSuccess({
    documentName: file.name,
    documentPreviewUrl: '',
    uploadedAt: new Date().toISOString()
  });
}

export default function LicenceUploadDropzone({
  licences = [],
  selectedLicenceId,
  onSelectLicenceId,
  onAttachFile,
  onPreviewLatest
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file) return;
    processUploadedLicenceFile(file, (payload) => {
      onAttachFile(selectedLicenceId, payload);
    });
  };

  return (
    <section
      aria-label="Licence Document Upload Dropzone"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer?.files);
      }}
      className={`bg-card-surface border border-dashed rounded-lg p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
        dragging ? 'border-primary bg-primary-tint/40' : 'border-primary/50'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-primary-tint flex items-center justify-center shrink-0">
          <Upload size={18} className="text-primary" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="font-label text-label-md font-semibold text-ink-charcoal block">
            Licence Document PDF / Image Upload Dropzone
          </span>
          <span className="font-body text-body-sm text-muted-slate block">
            Drop signed Form 20, 21, 20B, or GSTIN scan (PDF, JPG, PNG · Max 10 MB)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {licences.length > 0 && (
          <select
            aria-label="Select licence to attach uploaded scan"
            value={selectedLicenceId || ''}
            onChange={(e) => onSelectLicenceId(e.target.value)}
            className="max-w-[230px] rounded border border-border-architectural bg-stone-surface px-2.5 py-1.5 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            {licences.map((lic) => (
              <option key={lic.licenceId} value={lic.licenceId}>
                Attach to: {lic.formType || lic.title}
              </option>
            ))}
          </select>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm font-semibold cursor-pointer border-0 transition-colors"
        >
          <Upload size={14} aria-hidden="true" />
          <span>Select File</span>
        </button>

        <button
          type="button"
          onClick={onPreviewLatest}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-border-architectural bg-stone-surface hover:bg-page-canvas font-label text-label-sm font-semibold text-ink-charcoal cursor-pointer transition-colors"
        >
          <Eye size={14} aria-hidden="true" />
          <span>Preview Latest</span>
        </button>
      </div>
    </section>
  );
}
