import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, ErrorState, EmptyState } from '@/components/States';
import { formatPrice, ORDER_STATUSES, type Order } from '@/lib/types';
import { statusBadgeClass, statusLabel } from '@/pages/Orders';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  ...ORDER_STATUSES,
];

export function AdminOrders() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState<string | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase
      .from('orders')
      .select('*, profiles(email, full_name), order_items(*)')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setOrders((data ?? []) as unknown as Order[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (order: Order, status: string) => {
    if (!supabase) return;
    setUpdating(order.id);
    const { error: err } = await supabase.from('orders').update({ status }).eq('id', order.id);
    if (!err) setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: status as Order['status'] } : o)));
    setUpdating(null);
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (!search) return true;
    const needle = search.toLowerCase();
    return (
      o.order_number.toLowerCase().includes(needle) ||
      (o.profiles?.email ?? '').toLowerCase().includes(needle) ||
      (o.profiles?.full_name ?? '').toLowerCase().includes(needle)
    );
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl text-white">Orders</h1>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading orders..." />
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by order number or customer..."
                className="input-dark w-full pl-10"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-dark sm:w-48" aria-label="Filter by status">
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No orders found" message="Orders will appear here as customers check out." />
          ) : (
            <div className="space-y-3">
              {filtered.map((o) => (
                <div key={o.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-neutral-100">{o.order_number}</p>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] uppercase tracking-wider ${statusBadgeClass(o.status)}`}>
                          {statusLabel(o.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-500">
                        {o.profiles?.full_name || o.profiles?.email || 'Customer'} ·{' '}
                        {new Date(o.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} ·{' '}
                        {o.order_items?.length ?? 0} items · {o.payment_method.replace('_', ' ')}
                      </p>
                    </div>
                    <span className="font-semibold text-amber-300">{formatPrice(o.total, settings.currency)}</span>
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o, e.target.value)}
                      disabled={updating === o.id}
                      className="input-dark w-40"
                      aria-label={`Update status for ${o.order_number}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
