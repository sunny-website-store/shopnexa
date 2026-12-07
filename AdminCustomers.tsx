import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { LoadingBlock, ErrorState, EmptyState } from '@/components/States';
import type { Profile } from '@/lib/types';

export function AdminCustomers() {
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setCustomers(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAdmin = async (c: Profile) => {
    if (!supabase) return;
    setUpdating(c.id);
    const { error: err } = await supabase.from('profiles').update({ is_admin: !c.is_admin }).eq('id', c.id);
    if (!err) setCustomers((prev) => prev.map((p) => (p.id === c.id ? { ...p, is_admin: !c.is_admin } : p)));
    setUpdating(null);
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl text-white">Customers</h1>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading customers..." />
      ) : customers.length === 0 ? (
        <EmptyState title="No customers yet" message="Customers appear here after they sign up." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-800">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-900/80 text-left text-xs uppercase tracking-wider text-neutral-500">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 bg-neutral-900/40">
              {customers.map((c) => (
                <tr key={c.id} className="transition hover:bg-neutral-900/80">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-amber-400/10 text-sm font-semibold text-amber-300">
                        {(c.full_name || c.email).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-neutral-100">{c.full_name || '—'}</p>
                        <p className="text-xs text-neutral-500">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-400">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-neutral-400">
                    {new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleAdmin(c)}
                      disabled={updating === c.id}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition disabled:opacity-50 ${
                        c.is_admin
                          ? 'border-amber-400/60 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20'
                          : 'border-neutral-700 text-neutral-400 hover:border-amber-400/50 hover:text-amber-300'
                      }`}
                    >
                      {c.is_admin ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
                      {c.is_admin ? 'Admin' : 'Customer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
