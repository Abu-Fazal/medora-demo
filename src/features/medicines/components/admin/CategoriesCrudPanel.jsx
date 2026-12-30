import { useState } from 'react';
import toast from 'react-hot-toast';
import { FolderPlus, Pencil, Trash2 } from 'lucide-react';
import { slugify } from '../../../../core/utils/formatters';
import { Button, Modal, Toggle } from '../../../../shared/ui';

const ACCENT_OPTIONS = [
  { value: 'primary-tint', label: 'Emerald Mint', swatchClass: 'bg-primary-tint border-primary/40' },
  { value: 'cerulean-tint', label: 'Cerulean Cold', swatchClass: 'bg-cerulean-tint border-cerulean-blue/40' },
  { value: 'amber-tint', label: 'Turmeric Amber', swatchClass: 'bg-amber-tint border-amber-turmeric/40' },
  { value: 'terracotta-tint', label: 'Terracotta Warm', swatchClass: 'bg-terracotta-tint border-accent-terracotta/40' },
  { value: 'stone-surface', label: 'Warm Stone', swatchClass: 'bg-stone-surface border-border-strong' }
];

const EMPTY_CATEGORY = {
  name: '',
  slug: '',
  accentToken: 'primary-tint',
  description: '',
  sortOrder: 9,
  featuredOnHome: true,
  visible: true
};

export default function CategoriesCrudPanel({
  categories = [],
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);

  const openCreate = () => {
    setEditingCat(null);
    setForm({ ...EMPTY_CATEGORY, sortOrder: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      accentToken: cat.accentToken || 'stone-surface',
      description: cat.description || '',
      sortOrder: cat.sortOrder || 1,
      featuredOnHome: Boolean(cat.featuredOnHome),
      visible: cat.visible !== false
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter a Category Name.');
      return;
    }
    const payload = {
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      sortOrder: Number(form.sortOrder) || 99
    };

    if (editingCat) {
      onUpdateCategory(editingCat.categoryId, payload);
    } else {
      onCreateCategory(payload);
    }
    setModalOpen(false);
    setEditingCat(null);
  };

  const getSwatchClass = (token) =>
    ACCENT_OPTIONS.find((opt) => opt.value === token)?.swatchClass ||
    'bg-stone-surface border-border-architectural';

  return (
    <section aria-label="Medicine Categories Management" className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
            Health Categories
          </h1>
          <p className="font-body text-body-md text-muted-slate mt-1">
            Organize Home Bento categories and sidebar catalog aisles ({categories.length} total)
          </p>
        </div>

        <Button variant="accent" size="md" onClick={openCreate} className="self-start sm:self-auto shrink-0">
          <FolderPlus size={16} aria-hidden="true" />
          <span>Add Category</span>
        </Button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <article
            key={cat.categoryId}
            className="bg-card-surface border border-border-architectural rounded-lg p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`w-4 h-4 rounded border shrink-0 ${getSwatchClass(cat.accentToken)}`}
                    aria-hidden="true"
                  />
                  <span className="font-label text-[11px] text-muted-slate tabular-nums">
                    Order #{cat.sortOrder || 1} · /{cat.slug}
                  </span>
                </div>
                <h2 className="font-display text-headline-sm text-ink-charcoal leading-snug">
                  {cat.name}
                </h2>
                <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
                  {cat.description || 'Clinical retail pharmacy category'}
                </p>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums shrink-0">
                {cat.liveSkuCount ?? 0} SKUs
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-architectural">
              <div className="flex flex-wrap items-center gap-3">
                <Toggle
                  checked={cat.visible !== false}
                  onChange={(val) => onUpdateCategory(cat.categoryId, { visible: val })}
                  label="Visible"
                  ariaLabel={`Toggle visibility for ${cat.name}`}
                />
                <Toggle
                  checked={Boolean(cat.featuredOnHome)}
                  onChange={(val) => onUpdateCategory(cat.categoryId, { featuredOnHome: val })}
                  label="Home Bento"
                  ariaLabel={`Feature ${cat.name} on Home Bento`}
                />
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="p-1.5 rounded bg-transparent border-0 text-muted-slate hover:bg-stone-surface hover:text-ink-charcoal cursor-pointer"
                >
                  <Pencil size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="p-1.5 rounded bg-transparent border-0 text-muted-slate hover:bg-terracotta-tint hover:text-accent-terracotta-strong cursor-pointer"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? `Edit ${editingCat.name}` : 'Add Medicine Category'}
        description="Categories sync live to Home Bento cards and /medicines sidebar filters."
        maxWidth={540}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cat-name"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Category Name *
              </label>
              <input
                id="cat-name"
                type="text"
                required
                placeholder="e.g. Cardiac & BP Care"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    name: e.target.value,
                    slug: editingCat ? p.slug : slugify(e.target.value)
                  }))
                }
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                URL Slug
              </label>
              <input
                id="cat-slug"
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="cat-accent"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Bento Card Tint
              </label>
              <select
                id="cat-accent"
                value={form.accentToken}
                onChange={(e) => setForm((p) => ({ ...p, accentToken: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
              >
                {ACCENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cat-order"
                className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
              >
                Display Sort Order
              </label>
              <input
                id="cat-order"
                type="number"
                min="1"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-desc"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Short Description
            </label>
            <textarea
              id="cat-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Toggle
              checked={form.visible}
              onChange={(val) => setForm((p) => ({ ...p, visible: val }))}
              label="Visible on Public Catalog"
            />
            <Toggle
              checked={form.featuredOnHome}
              onChange={(val) => setForm((p) => ({ ...p, featuredOnHome: val }))}
              label="Feature on Home Bento"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              {editingCat ? 'Save Category' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        description="Medicines inside this category will remain in your catalog under General."
        maxWidth={440}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget) {
                  onDeleteCategory(deleteTarget.categoryId, deleteTarget.name);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete Category
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <p className="font-body text-body-sm text-ink-charcoal leading-relaxed">
            Remove category <strong>{deleteTarget.name}</strong> ({deleteTarget.liveSkuCount ?? 0}{' '}
            linked SKUs)?
          </p>
        )}
      </Modal>
    </section>
  );
}
