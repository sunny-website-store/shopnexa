import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, ErrorState, EmptyState, Spinner } from '@/components/States';
import { formatPrice, type Category, type Product } from '@/lib/types';

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  description: '',
  price: '',
  compare_at_price: '',
  category_id: '',
  images: '',
  stock: '0',
  sku: '',
  is_featured: false,
  is_active: true,
  rating: '5',
};

type FormState = typeof EMPTY_PRODUCT;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminProducts() {
  const { settings } = useSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<Product | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [prodRes, catRes] = await Promise.all([
      supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
    ]);
    if (prodRes.error) setError(prodRes.error.message);
    else setProducts(prodRes.data ?? []);
    if (!catRes.error) setCategories(catRes.data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: String(p.price),
      compare_at_price: p.compare_at_price ? String(p.compare_at_price) : '',
      category_id: p.category_id ?? '',
      images: (p.images ?? []).join('\n'),
      stock: String(p.stock),
      sku: p.sku ?? '',
      is_featured: p.is_featured,
      is_active: p.is_active,
      rating: String(p.rating),
    });
    setFormError('');
    setShowForm(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    if (!supabase) {
      setFormError('Saving is unavailable in this demo mode.');
      setSaving(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      description: form.description.trim(),
      price: Number(form.price) || 0,
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      category_id: form.category_id || null,
      images: form.images
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      stock: Math.max(0, parseInt(form.stock, 10) || 0),
      sku: form.sku.trim(),
      is_featured: form.is_featured,
      is_active: form.is_active,
      rating: Math.min(5, Math.max(0, Number(form.rating) || 5)),
    };

    const { error: err } = editing
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload);

    if (err) {
      setFormError(err.message.includes('duplicate') ? 'A product with this name/slug already exists.' : err.message);
      setSaving(false);
      return;
    }
    setShowForm(false);
    setSaving(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting || !supabase) return;
    const { error: err } = await supabase.from('products').delete().eq('id', deleting.id);
    if (!err) setProducts((prev) => prev.filter((p) => p.id !== deleting.id));
    setDeleting(null);
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const field = 'input-dark w-full';
  const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl text-white">Products</h1>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading products..." />
      ) : (
        <>
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className={`${field} pl-10`}
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No products" message="Add your first product to get started." />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-neutral-800">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-neutral-800 bg-neutral-900/80 text-left text-xs uppercase tracking-wider text-neutral-500">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800 bg-neutral-900/40">
                  {filtered.map((p) => (
                    <tr key={p.id} className="transition hover:bg-neutral-900/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                            {p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-100">{p.name}</p>
                            <p className="text-xs text-neutral-500">{p.sku || p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-neutral-400">{p.categories?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-amber-300">{formatPrice(p.price, settings.currency)}</td>
                      <td className="px-4 py-3">
                        <span className={p.stock <= 5 ? 'text-amber-300' : 'text-neutral-300'}>{p.stock}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] uppercase tracking-wider ${
                            p.is_active
                              ? 'border-green-800/60 bg-green-950/40 text-green-300'
                              : 'border-neutral-700 text-neutral-400'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-neutral-700 p-2 text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleting(p)}
                            className="rounded-lg border border-neutral-700 p-2 text-neutral-300 transition hover:border-red-800 hover:text-red-300"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <form onSubmit={save} className="my-8 w-full max-w-2xl space-y-4 rounded-2xl border border-neutral-700 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-white">{editing ? `Edit: ${editing.name}` : 'New Product'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{formError}</p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={labelCls}>Name</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : slugify(e.target.value) })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Slug</span>
                <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Category</span>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={field}>
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>Price ({settings.currency})</span>
                <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Compare-at Price (optional)</span>
                <input type="number" min="0" step="0.01" value={form.compare_at_price} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Stock</span>
                <input required type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>SKU</span>
                <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={field} />
              </label>
              <label className="block sm:col-span-2">
                <span className={labelCls}>Image URLs (one per line)</span>
                <textarea rows={3} value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className={`${field} resize-none`} placeholder="https://..." />
              </label>
              <label className="block sm:col-span-2">
                <span className={labelCls}>Description</span>
                <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${field} resize-none`} />
              </label>
              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm text-neutral-300">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-amber-400" />
                  Active (visible in store)
                </label>
                <label className="flex items-center gap-2 text-sm text-neutral-300">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="accent-amber-400" />
                  Featured
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-neutral-700 px-5 py-2.5 text-sm text-neutral-300 hover:border-neutral-500">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950 disabled:opacity-60">
                {saving && <Spinner className="h-4 w-4" />}
                {editing ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* delete confirm */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-700 bg-neutral-900 p-6 text-center">
            <Trash2 className="mx-auto mb-3 h-8 w-8 text-red-400" />
            <h3 className="mb-1 font-heading text-lg text-white">Delete "{deleting.name}"?</h3>
            <p className="mb-6 text-sm text-neutral-400">This cannot be undone. Order history for this product is preserved.</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleting(null)} className="rounded-full border border-neutral-700 px-5 py-2.5 text-sm text-neutral-300">
                Cancel
              </button>
              <button onClick={confirmDelete} className="rounded-full bg-red-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
