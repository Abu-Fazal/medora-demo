import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { formatDateTime } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { authService, storeService } from '../../services';
import { PageTransition, TextMaskReveal } from '../../shared/animations';
import { Badge, Button, Drawer, EmptyState, Modal, RoleAccessBanner } from '../../shared/ui';

const STATUS_TABS = [
  { key: 'ALL', label: 'All Inquiries' },
  { key: 'NEW', label: 'New / Unread' },
  { key: 'IN_REVIEW', label: 'In Review' },
  { key: 'RESOLVED', label: 'Resolved' }
];

function normalizeStatus(status) {
  const s = String(status || 'NEW').toUpperCase();
  if (s === 'RECEIVED') return 'NEW';
  return s;
}

function statusBadgeMeta(status) {
  const norm = normalizeStatus(status);
  if (norm === 'RESOLVED') return { label: 'Resolved', variant: 'primary' };
  if (norm === 'IN_REVIEW') return { label: 'In Review', variant: 'amber' };
  return { label: 'New', variant: 'terracotta' };
}

function isEmail(contact) {
  return String(contact || '').includes('@');
}

function cleanDigits(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

export default function AdminInquiriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusTab, setStatusTab] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { allInquiries, branches, activeBranch, session } = useServiceData(
    [ENTITIES.INQUIRIES, ENTITIES.BRANCHES, ENTITIES.SETTINGS, ENTITIES.AUTH_SESSION],
    () => ({
      allInquiries: storeService.listInquiries(),
      branches: storeService.listBranches(),
      activeBranch: storeService.getActiveBranch(),
      session: authService.getSession()
    })
  );

  const inquiries = useMemo(() => {
    if (!branchFilter || branchFilter === 'ALL') return allInquiries;
    return allInquiries.filter((i) => (i.branchId || 'branch_gk2') === branchFilter);
  }, [allInquiries, branchFilter]);

  const currentRole = session?.user?.role || 'SUPER_ADMIN';
  const canEdit = authService.canAccess('medicines', 'Edit');
  const canDelete = authService.canAccess('publish', 'Full');

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
  }, [searchParams]);

  const branchNameMap = useMemo(
    () => new Map(branches.map((b) => [b.branchId, b.shortName || b.name])),
    [branches]
  );

  const counts = useMemo(() => {
    const all = inquiries.length;
    const unread = inquiries.filter((i) => normalizeStatus(i.status) === 'NEW').length;
    const inReview = inquiries.filter((i) => normalizeStatus(i.status) === 'IN_REVIEW').length;
    const resolved = inquiries.filter((i) => normalizeStatus(i.status) === 'RESOLVED').length;
    return { ALL: all, NEW: unread, IN_REVIEW: inReview, RESOLVED: resolved };
  }, [inquiries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusTab !== 'ALL' && normalizeStatus(item.status) !== statusTab) return false;
      if (!q) return true;
      return (
        String(item.fullName || '').toLowerCase().includes(q) ||
        String(item.contact || '').toLowerCase().includes(q) ||
        String(item.topic || '').toLowerCase().includes(q) ||
        String(item.medicineName || '').toLowerCase().includes(q) ||
        String(item.message || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusTab, searchQuery]);

  const selectedInquiry = useMemo(
    () => inquiries.find((i) => i.inquiryId === selectedId) || null,
    [inquiries, selectedId]
  );

  useEffect(() => {
    if (selectedInquiry) {
      setNoteDraft(selectedInquiry.staffNote || '');
    }
  }, [selectedInquiry?.inquiryId]);

  const handleStatusChange = (inquiry, nextStatus) => {
    if (!canEdit) {
      toast.error('Your current role cannot update inquiry status.');
      return;
    }
    const res = storeService.updateInquiry(inquiry.inquiryId, { status: nextStatus });
    if (res.ok) {
      toast.success(`Marked inquiry from ${inquiry.fullName} as ${statusBadgeMeta(nextStatus).label}`);
    }
  };

  const handleSaveStaffNote = () => {
    if (!selectedInquiry) return;
    if (!canEdit) {
      toast.error('Your current role cannot save staff response notes.');
      return;
    }
    const res = storeService.updateInquiry(selectedInquiry.inquiryId, {
      staffNote: noteDraft.trim()
    });
    if (res.ok) {
      toast.success('Pharmacist follow-up note saved.');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (!canDelete) {
      toast.error('Only Super Admin can delete patient inquiry records.');
      setDeleteTarget(null);
      return;
    }
    const res = storeService.deleteInquiry(deleteTarget.inquiryId);
    if (res.ok) {
      if (selectedId === deleteTarget.inquiryId) setSelectedId(null);
      toast.success(`Removed inquiry from ${deleteTarget.fullName}`);
      setDeleteTarget(null);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (searchParams.has('q')) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-5">
        {/* 1. Header & Branch Scope */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Patient Inquiries &amp; Rx Inbox
              </h1>
            </TextMaskReveal>
            <p className="font-label text-label-md text-muted-slate mt-1">
              Live requests submitted from the public Contact &amp; Prescription Desk
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 rounded border border-border-architectural bg-card-surface px-3 py-1.5">
              <Building2 size={14} className="text-primary shrink-0" aria-hidden="true" />
              <select
                aria-label="Filter inquiries by branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="bg-transparent border-0 font-label text-label-sm text-ink-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Branches ({branches.length})</option>
                {activeBranch && (
                  <option value={activeBranch.branchId}>
                    Active: {activeBranch.shortName || activeBranch.name}
                  </option>
                )}
                {branches
                  .filter((b) => b.branchId !== activeBranch?.branchId)
                  .map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.shortName || b.name}
                    </option>
                  ))}
              </select>
            </div>

            <Badge variant={counts.NEW > 0 ? 'terracotta' : 'primary'} dot tabular>
              {counts.NEW} Unread
            </Badge>
          </div>
        </div>

        {!canDelete && (
          <RoleAccessBanner
            moduleLabel="Patient Inquiries"
            currentRole={currentRole}
            accessLevel={canEdit ? 'Edit' : 'View'}
            requiredAction="delete archived patient inquiries"
          />
        )}

        {/* 2. Status Filter Pills + Search Toolbar */}
        <section className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden">
          <div className="px-4 py-3.5 border-b border-border-architectural bg-page-canvas/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter inquiries by status">
              {STATUS_TABS.map((tab) => {
                const active = statusTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusTab(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-sm font-semibold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-forest-pine text-on-forest-pine border-forest-pine'
                        : 'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[11px] tabular-nums ${
                        active ? 'bg-primary text-on-primary' : 'bg-stone-surface text-muted-slate'
                      }`}
                    >
                      {counts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[290px]">
              <Search
                size={14}
                className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search caller, phone, medicine..."
                aria-label="Search patient inquiries"
                className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-0.5"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={<Inbox size={24} />}
                title="No inquiries match this view"
                description="Submissions from the public Contact & Rx desk appear here in real time."
                actionLabel="Reset Inbox Filters"
                onAction={() => {
                  setStatusTab('ALL');
                  setBranchFilter('ALL');
                  handleClearSearch();
                }}
              />
            </div>
          ) : (
            <>
              {/* Desktop Inbox Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
                      <th scope="col" className="py-2.5 px-4 font-semibold">
                        Patient &amp; Contact
                      </th>
                      <th scope="col" className="py-2.5 px-4 font-semibold">
                        Topic &amp; Medicine
                      </th>
                      <th scope="col" className="py-2.5 px-4 font-semibold">
                        Branch
                      </th>
                      <th scope="col" className="py-2.5 px-4 font-semibold">
                        Received
                      </th>
                      <th scope="col" className="py-2.5 px-4 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="py-2.5 px-4 font-semibold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal">
                    {filtered.map((item) => {
                      const badge = statusBadgeMeta(item.status);
                      const isUnread = normalizeStatus(item.status) === 'NEW';
                      return (
                        <tr
                          key={item.inquiryId}
                          className={`hover:bg-page-canvas/80 transition-colors ${
                            isUnread ? 'bg-terracotta-tint/20' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                              {item.fullName}
                            </span>
                            <span className="font-label text-[12px] text-muted-slate tabular-nums">
                              {item.contact}
                            </span>
                          </td>
                          <td className="py-3 px-4 max-w-[340px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="stone">{item.topic || 'General'}</Badge>
                              {item.rxFileName && (
                                <Badge variant="cerulean">
                                  <FileText size={11} aria-hidden="true" />
                                  <span>Rx Attached</span>
                                </Badge>
                              )}
                            </div>
                            {item.medicineName && (
                              <span className="font-label text-[12px] font-medium text-ink-charcoal block mt-1 truncate">
                                {item.medicineName}
                              </span>
                            )}
                            <p className="font-body text-[12px] text-muted-slate truncate mt-0.5">
                              {item.message}
                            </p>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-label text-label-sm text-muted-slate">
                            {branchNameMap.get(item.branchId) || 'Greater Kailash II (Main)'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-label text-[12px] text-muted-slate tabular-nums">
                            {formatDateTime(item.createdAt)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <Badge variant={badge.variant} dot={isUnread}>
                              {badge.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setSelectedId(item.inquiryId)}
                              >
                                Inspect
                              </Button>
                              {normalizeStatus(item.status) !== 'RESOLVED' && canEdit && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => handleStatusChange(item, 'RESOLVED')}
                                >
                                  <CheckCircle2 size={14} aria-hidden="true" />
                                  <span>Resolve</span>
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Stacked Cards */}
              <div className="lg:hidden divide-y divide-border-architectural">
                {filtered.map((item) => {
                  const badge = statusBadgeMeta(item.status);
                  return (
                    <div key={item.inquiryId} className="p-4 flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                            {item.fullName}
                          </span>
                          <span className="font-label text-[12px] text-muted-slate tabular-nums">
                            {item.contact}
                          </span>
                        </div>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="stone">{item.topic || 'General'}</Badge>
                        {item.rxFileName && <Badge variant="cerulean">Rx: {item.rxFileName}</Badge>}
                      </div>

                      {item.medicineName && (
                        <span className="font-label text-label-sm font-medium text-ink-charcoal">
                          SKU: {item.medicineName}
                        </span>
                      )}

                      <p className="font-body text-body-sm text-muted-slate line-clamp-2">
                        {item.message}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-label text-[11px] text-muted-slate tabular-nums">
                          {formatDateTime(item.createdAt)}
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedId(item.inquiryId)}
                        >
                          Open Details
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* 3. Slide-Over Inquiry Inspection & Response Drawer */}
        <Drawer
          open={Boolean(selectedInquiry)}
          onClose={() => setSelectedId(null)}
          subtitle={selectedInquiry ? `Inquiry Ref: ${selectedInquiry.inquiryId}` : ''}
          title={selectedInquiry?.fullName || 'Patient Inquiry'}
          width={520}
          footer={
            selectedInquiry && (
              <>
                {canDelete && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(selectedInquiry)}
                    className="mr-auto"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Delete</span>
                  </Button>
                )}
                <Button variant="secondary" onClick={() => setSelectedId(null)}>
                  Close
                </Button>
                <Button
                  variant="accent"
                  disabled={!canEdit}
                  onClick={handleSaveStaffNote}
                >
                  Save Staff Note
                </Button>
              </>
            )
          }
        >
          {selectedInquiry && (
            <div className="flex flex-col gap-5">
              {/* Contact & Quick Response Strip */}
              <div className="rounded-lg border border-border-architectural bg-page-canvas p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={statusBadgeMeta(selectedInquiry.status).variant} dot>
                    {statusBadgeMeta(selectedInquiry.status).label}
                  </Badge>
                  <span className="font-label text-[12px] text-muted-slate tabular-nums inline-flex items-center gap-1">
                    <Clock size={12} aria-hidden="true" />
                    {formatDateTime(selectedInquiry.createdAt)}
                  </span>
                </div>

                <div className="font-body text-body-sm text-ink-charcoal flex flex-col gap-1">
                  <div>
                    <span className="text-muted-slate">Branch: </span>
                    <strong>
                      {branchNameMap.get(selectedInquiry.branchId) || 'Greater Kailash II (Main)'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-muted-slate">Topic: </span>
                    <strong>{selectedInquiry.topic}</strong>
                  </div>
                  {selectedInquiry.medicineName && (
                    <div>
                      <span className="text-muted-slate">Requested SKU: </span>
                      <strong>{selectedInquiry.medicineName}</strong>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-architectural">
                  {isEmail(selectedInquiry.contact) ? (
                    <Button
                      as="a"
                      href={`mailto:${selectedInquiry.contact}`}
                      variant="secondary"
                      size="sm"
                    >
                      <Mail size={14} aria-hidden="true" />
                      <span>Email Caller</span>
                    </Button>
                  ) : (
                    <>
                      <Button
                        as="a"
                        href={`tel:${cleanDigits(selectedInquiry.contact)}`}
                        variant="secondary"
                        size="sm"
                      >
                        <Phone size={14} aria-hidden="true" />
                        <span>Call Patient</span>
                      </Button>
                      <Button
                        as="a"
                        href={`https://wa.me/${cleanDigits(selectedInquiry.contact)}`}
                        target="_blank"
                        rel="noreferrer"
                        variant="primary"
                        size="sm"
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        <span>WhatsApp Reply</span>
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Patient Message */}
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm font-semibold text-ink-charcoal">
                  Patient Message
                </span>
                <div className="rounded-lg border border-border-architectural bg-card-surface p-3.5 font-body text-body-md text-ink-charcoal leading-relaxed">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Rx File Attachment if present */}
              {selectedInquiry.rxFileName && (
                <div className="rounded-lg border border-cerulean-blue/35 bg-cerulean-tint px-3.5 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={16} className="text-cerulean-strong shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="font-label text-label-sm font-semibold text-on-cerulean-tint block truncate">
                        {selectedInquiry.rxFileName}
                      </span>
                      <span className="font-body text-[11px] text-on-cerulean-tint/80">
                        Prescription file attached via public dropzone
                      </span>
                    </div>
                  </div>
                  <Badge variant="stone">Verified Format</Badge>
                </div>
              )}

              {/* Workflow Status Selector */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm font-semibold text-ink-charcoal">
                  Update Workflow Status
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'NEW', label: 'New' },
                    { key: 'IN_REVIEW', label: 'In Review' },
                    { key: 'RESOLVED', label: 'Resolved' }
                  ].map((st) => {
                    const active = normalizeStatus(selectedInquiry.status) === st.key;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => handleStatusChange(selectedInquiry, st.key)}
                        className={`py-2 px-3 rounded border font-label text-label-sm font-semibold cursor-pointer transition-colors disabled:opacity-50 ${
                          active
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pharmacist Internal Note */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inq-staff-note"
                  className="font-label text-label-sm font-semibold text-ink-charcoal"
                >
                  Pharmacist Follow-Up Note (Internal)
                </label>
                <textarea
                  id="inq-staff-note"
                  rows={3}
                  disabled={!canEdit}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Log callback time, confirmed batch number, or substitute advised..."
                  className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary disabled:opacity-60"
                />
              </div>
            </div>
          )}
        </Drawer>

        {/* Delete Confirmation Modal */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Patient Inquiry?"
          description={`Remove inquiry record from "${deleteTarget?.fullName}" permanently from local demo storage?`}
          maxWidth={440}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete Inquiry
              </Button>
            </>
          }
        >
          <p className="font-body text-body-sm text-muted-slate">
            This removes the inquiry entry from the inbox and logs the deletion in audit history.
          </p>
        </Modal>
      </div>
    </PageTransition>
  );
}
