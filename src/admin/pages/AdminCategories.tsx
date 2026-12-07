import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { LoadingBlock, ErrorState, Spinner } from '@/components/States';
import type { Category } from '@/lib/types';

const EMPTY = { name: '', slug: '', description: '', image_url: '' };

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<Category | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase.from('categories').select('*').order('name');
    if (err) setError(err.message);
    else setCategories(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, slug: c.slug, description: c.description, image_url: c.image_url });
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
      image_url: form.image_url.trim(),
    };
    const { error: err } = editing
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload);
    if (err) {
      setFormError(err.message.includes('duplicate') ? 'A category with this slug already exists.' : err.message);
      setSaving(false);
      return;
    }
    setShowForm(false);
    setSaving(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting || !supabase) return;
    const { error: err } = await supabase.from('categories').delete().eq('id', deleting.id);
    if (!err) setCategories((prev) => prev.filter((c) => c.id !== deleting.id));
    setDeleting(null);
  };

  const field = 'input-dark w-full';
  const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl text-white">Categories</h1>
        <button
          onClick={() => {
            setEditing(null);
            setForm(EMPTY);
            setFormError('');
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading categories..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
              <div className="aspect-video bg-neutral-800">
                {c.image_url && <img src={c.image_url} alt={c.name} className="h-full w-full object-cover" />}
              </div>
              <div className="p-4">
                <h3 className="font-heading text-base text-neutral-100">{c.name}</h3>
                <p className="text-xs text-neutral-500">/{c.slug}</p>
                {c.description && <p className="mt-2 line-clamp-2 text-sm text-neutral-400">{c.description}</p>}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => openEdit(c)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-neutral-700 py-2 text-xs text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setDeleting(c)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <form onSubmit={save} className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-700 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-white">{editing ? 'Edit Category' : 'New Category'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{formError}</p>
            )}
            <label className="block">
              <span className={labelCls}>Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : slugify(e.target.value) })}
                className={field}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Slug</span>
              <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Image URL</span>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className={field} placeholder="https://..." />
            </label>
            <label className="block">
              <span className={labelCls}>Description</span>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${field} resize-none`} />
            </label>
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
            <h3 className="mb-1 font-heading text-lg text-white">Delete "{deleting.name}"?</h3>
            <p className="mb-6 text-sm text-neutral-400">Products in this category will keep their data but lose the category.</p>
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
