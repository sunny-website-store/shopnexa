import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, TicketPercent, Ticket } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, ErrorState, EmptyState, Spinner } from '@/components/States';
import { formatPrice, type Coupon } from '@/lib/types';

const EMPTY = {
  code: '',
  type: 'percent' as 'percent' | 'fixed',
  value: '',
  min_order: '0',
  expires_at: '',
  usage_limit: '',
  is_active: true,
};

export function AdminCoupons() {
  const { settings } = useSettings();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<Coupon | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setCoupons(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (c: Coupon) => {
    setEditing(c);
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      min_order: String(c.min_order),
      expires_at: c.expires_at ? c.expires_at.slice(0, 10) : '',
      usage_limit: c.usage_limit !== null ? String(c.usage_limit) : '',
      is_active: c.is_active,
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
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      min_order: Number(form.min_order) || 0,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      usage_limit: form.usage_limit ? parseInt(form.usage_limit, 10) : null,
      is_active: form.is_active,
    };
    const { error: err } = editing
      ? await supabase.from('coupons').update(payload).eq('id', editing.id)
      : await supabase.from('coupons').insert(payload);
    if (err) {
      setFormError(err.message.includes('duplicate') ? 'A coupon with this code already exists.' : err.message);
      setSaving(false);
      return;
    }
    setShowForm(false);
    setSaving(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting || !supabase) return;
    const { error: err } = await supabase.from('coupons').delete().eq('id', deleting.id);
    if (!err) setCoupons((prev) => prev.filter((c) => c.id !== deleting.id));
    setDeleting(null);
  };

  const isExpired = (c: Coupon) => c.expires_at && new Date(c.expires_at) < new Date();

  const field = 'input-dark w-full';
  const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl text-white">Coupons</h1>
        <button
          onClick={() => {
            setEditing(null);
            setForm(EMPTY);
            setFormError('');
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Coupon
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading coupons..." />
      ) : coupons.length === 0 ? (
        <EmptyState icon={<Ticket className="h-10 w-10" />} title="No coupons" message="Create discount codes for your customers." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-800">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-900/80 text-left text-xs uppercase tracking-wider text-neutral-500">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Order</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Used</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 bg-neutral-900/40">
              {coupons.map((c) => (
                <tr key={c.id} className="transition hover:bg-neutral-900/80">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {c.type === 'percent' ? (
                        <TicketPercent className="h-4 w-4 text-amber-300" />
                      ) : (
                        <Ticket className="h-4 w-4 text-amber-300" />
                      )}
                      <span className="font-mono font-medium text-neutral-100">{c.code}</span>
                      {!c.is_active && (
                        <span className="rounded-full border border-neutral-700 px-2 py-0.5 text-[10px] uppercase text-neutral-400">Off</span>
                      )}
                      {isExpired(c) && (
                        <span className="rounded-full border border-red-900/60 bg-red-950/40 px-2 py-0.5 text-[10px] uppercase text-red-300">Expired</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-amber-300">
                    {c.type === 'percent' ? `${Number(c.value)}%` : formatPrice(c.value, settings.currency)}
                  </td>
                  <td className="px-4 py-3 text-neutral-400">
                    {Number(c.min_order) > 0 ? formatPrice(c.min_order, settings.currency) : '—'}
                  </td>
                  <td className="px-4 py-3 text-neutral-400">
                    {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-4 py-3 text-neutral-400">
                    {c.used_count}
                    {c.usage_limit !== null ? ` / ${c.usage_limit}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(c)}
                        className="rounded-lg border border-neutral-700 p-2 text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
                        aria-label={`Edit ${c.code}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(c)}
                        className="rounded-lg border border-neutral-700 p-2 text-neutral-300 transition hover:border-red-800 hover:text-red-300"
                        aria-label={`Delete ${c.code}`}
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

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <form onSubmit={save} className="my-8 w-full max-w-md space-y-4 rounded-2xl border border-neutral-700 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-white">{editing ? `Edit: ${editing.code}` : 'New Coupon'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{formError}</p>
            )}
            <label className="block">
              <span className={labelCls}>Code</span>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className={`${field} font-mono uppercase`}
                placeholder="SUMMER20"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Type</span>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'percent' | 'fixed' })} className={field}>
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>{form.type === 'percent' ? 'Percent Off' : `Amount Off (${settings.currency})`}</span>
                <input required type="number" min="0" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Minimum Order ({settings.currency})</span>
                <input type="number" min="0" step="0.01" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={labelCls}>Usage Limit (optional)</span>
                <input type="number" min="1" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} className={field} placeholder="Unlimited" />
              </label>
              <label className="block sm:col-span-2">
                <span className={labelCls}>Expires On (optional)</span>
                <input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className={field} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-amber-400" />
              Active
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
            <h3 className="mb-1 font-heading text-lg text-white">Delete "{deleting.code}"?</h3>
            <p className="mb-6 text-sm text-neutral-400">Customers will no longer be able to use this code.</p>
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
