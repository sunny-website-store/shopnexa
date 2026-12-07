import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, ErrorState, Spinner } from '@/components/States';
import type { Settings } from '@/lib/types';

export function AdminSettings() {
  const { refresh } = useSettings();
  const [form, setForm] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data, error: err } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
      if (err) setError(err.message);
      else if (data) setForm(data);
      setLoading(false);
    })();
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage('');
    setError('');
    if (!supabase) {
      setError('Saving is unavailable in this demo mode.');
      setSaving(false);
      return;
    }
    const { id: _id, ...updates } = form;
    const { error: err } = await supabase.from('settings').update(updates).eq('id', 1);
    if (err) setError(err.message);
    else {
      setMessage('Store settings saved.');
      await refresh();
    }
    setSaving(false);
  };

  if (loading) return <LoadingBlock label="Loading settings..." />;
  if (error && !form) return <ErrorState message={error} onRetry={() => setLoading(true)} />;
  if (!form) return <ErrorState message="Store settings not found." onRetry={() => setLoading(true)} />;

  const field = 'input-dark w-full';
  const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400';

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl text-white">Store Settings</h1>

      {message && (
        <p className="mb-6 rounded-lg border border-green-900/50 bg-green-950/40 px-4 py-3 text-sm text-green-300">{message}</p>
      )}
      {error && (
        <p className="mb-6 rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{error}</p>
      )}

      <form onSubmit={save} className="space-y-6">
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-4 font-heading text-base text-white">Store Identity</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Store Name</span>
              <input required value={form.store_name} onChange={(e) => set('store_name', e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Currency Code</span>
              <input required value={form.currency} onChange={(e) => set('currency', e.target.value.toUpperCase())} className={field} maxLength={3} />
            </label>
            <label className="block">
              <span className={labelCls}>Store Email</span>
              <input required type="email" value={form.store_email} onChange={(e) => set('store_email', e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Store Phone</span>
              <input value={form.store_phone} onChange={(e) => set('store_phone', e.target.value)} className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelCls}>Store Address</span>
              <input value={form.store_address} onChange={(e) => set('store_address', e.target.value)} className={field} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-4 font-heading text-base text-white">Social &amp; Messaging</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>WhatsApp Number</span>
              <input value={form.whatsapp_number} onChange={(e) => set('whatsapp_number', e.target.value)} className={field} placeholder="15550001234" />
            </label>
            <label className="block">
              <span className={labelCls}>Instagram URL</span>
              <input value={form.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} className={field} placeholder="https://instagram.com/..." />
            </label>
            <label className="block">
              <span className={labelCls}>Facebook URL</span>
              <input value={form.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>YouTube URL</span>
              <input value={form.youtube_url} onChange={(e) => set('youtube_url', e.target.value)} className={field} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-4 font-heading text-base text-white">Payment</h2>
          <div className="mb-4 flex gap-6">
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <input type="checkbox" checked={form.cod_enabled} onChange={(e) => set('cod_enabled', e.target.checked)} className="accent-amber-400" />
              Cash on Delivery
            </label>
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <input type="checkbox" checked={form.bank_transfer_enabled} onChange={(e) => set('bank_transfer_enabled', e.target.checked)} className="accent-amber-400" />
              Bank Transfer
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Bank Name</span>
              <input value={form.payment_bank_name} onChange={(e) => set('payment_bank_name', e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Account Name</span>
              <input value={form.payment_account_name} onChange={(e) => set('payment_account_name', e.target.value)} className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelCls}>Account Number</span>
              <input value={form.payment_account_number} onChange={(e) => set('payment_account_number', e.target.value)} className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelCls}>Payment Instructions</span>
              <textarea rows={3} value={form.payment_instructions} onChange={(e) => set('payment_instructions', e.target.value)} className={`${field} resize-none`} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-4 font-heading text-base text-white">Shipping</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Shipping Fee ({form.currency})</span>
              <input required type="number" min="0" step="0.01" value={form.shipping_fee} onChange={(e) => set('shipping_fee', Number(e.target.value))} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Free Shipping Threshold ({form.currency})</span>
              <input required type="number" min="0" step="0.01" value={form.free_shipping_threshold} onChange={(e) => set('free_shipping_threshold', Number(e.target.value))} className={field} />
            </label>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full gold-gradient px-8 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Spinner className="h-4 w-4" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
