import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { LoadingBlock, ErrorState, EmptyState, Spinner } from '@/components/States';
import type { Banner } from '@/lib/types';

const EMPTY = {
  title: '',
  subtitle: '',
  image_url: '',
  cta_text: 'Shop Now',
  cta_link: '/shop',
  sort_order: '0',
  is_active: true,
};

export function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<Banner | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase.from('banners').select('*').order('sort_order');
    if (err) setError(err.message);
    else setBanners(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({
      title: b.title,
      subtitle: b.subtitle,
      image_url: b.image_url,
      cta_text: b.cta_text,
      cta_link: b.cta_link,
      sort_order: String(b.sort_order),
      is_active: b.is_active,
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
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      image_url: form.image_url.trim(),
      cta_text: form.cta_text.trim() || 'Shop Now',
      cta_link: form.cta_link.trim() || '/shop',
      sort_order: parseInt(form.sort_order, 10) || 0,
      is_active: form.is_active,
    };
    const { error: err } = editing
      ? await supabase.from('banners').update(payload).eq('id', editing.id)
      : await supabase.from('banners').insert(payload);
    if (err) {
      setFormError(err.message);
      setSaving(false);
      return;
    }
    setShowForm(false);
    setSaving(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting || !supabase) return;
    const { error: err } = await supabase.from('banners').delete().eq('id', deleting.id);
    if (!err) setBanners((prev) => prev.filter((b) => b.id !== deleting.id));
    setDeleting(null);
  };

  const field = 'input-dark w-full';
  const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl text-white">Banners</h1>
        <button
          onClick={() => {
            setEditing(null);
            setForm(EMPTY);
            setFormError('');
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading banners..." />
      ) : banners.length === 0 ? (
        <EmptyState title="No banners" message="Add homepage banners to highlight featured collections." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div key={b.id} className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
              <div className="relative aspect-video bg-neutral-800">
                {b.image_url && <img src={b.image_url} alt={b.title} className="h-full w-full object-cover" />}
                {!b.is_active && (
                  <span className="absolute right-3 top-3 rounded-full border border-neutral-600 bg-neutral-950/80 px-3 py-1 text-[11px] uppercase tracking-wider text-neutral-300">
                    Hidden
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-heading text-base text-neutral-100">{b.title}</h3>
                {b.subtitle && <p className="mt-1 text-sm text-neutral-400">{b.subtitle}</p>}
                <p className="mt-2 text-xs text-neutral-500">
                  Button: "{b.cta_text}" → {b.cta_link} · Order {b.sort_order}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => openEdit(b)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-neutral-700 py-2 text-xs text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setDeleting(b)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-2 text-xs text-neutral-300 transition hover:border-red-800 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <form onSubmit={save} className="my-8 w-full max-w-lg space-y-4 rounded-2xl border border-neutral-700 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-white">{editing ? 'Edit Banner' : 'New Banner'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{formError}</p>
            )}
            <label className="block">
              <span className={labelCls}>Title</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Subtitle</span>
              <textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={`${field} resize-none`} />
            </label>
            <label className="block">
              <span className={labelCls}>Image URL</span>
              <input required value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className={field} placeholder="https://..." />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Button Text</span>
                <input value={form.cta_text} onChange={(e) => setForm({ ...form, cta_text: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Button Link</span>
                <input value={form.cta_link} onChange={(e) => setForm({ ...form, cta_link: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Sort Order</span>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className={field} />
              </label>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-sm text-neutral-300">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-amber-400" />
                  Active (shown on homepage)
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-neutral-700 px-5 py-2.5 text-sm text-neutral-300">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950 disabled:opacity-60">
                {saving && <Spinner className="h-4 w-4" />}
                {editing ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-700 bg-neutral-900 p-6 text-center">
            <Star className="mx-auto mb-3 h-8 w-8 text-red-400" />
            <h3 className="mb-1 font-heading text-lg text-white">Delete "{deleting.title}"?</h3>
            <p className="mb-6 text-sm text-neutral-400">This banner will be removed from the homepage.</p>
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
