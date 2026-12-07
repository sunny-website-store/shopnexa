import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useSettings } from '@/lib/SettingsContext';
import { EmptyState, LoadingBlock, ErrorState } from '@/components/States';
import { formatPrice, ORDER_STATUSES, type Order } from '@/lib/types';

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'pending':
      return 'border-amber-500/50 bg-amber-500/10 text-amber-300';
    case 'processing':
      return 'border-blue-800/60 bg-blue-950/40 text-blue-300';
    case 'shipped':
      return 'border-violet-800/60 bg-violet-950/40 text-violet-300';
    case 'delivered':
      return 'border-green-800/60 bg-green-950/40 text-green-300';
    case 'cancelled':
      return 'border-red-900/60 bg-red-950/40 text-red-300';
    default:
      return 'border-neutral-700 bg-neutral-900 text-neutral-300';
  }
}

export function statusLabel(status: string): string {
  return ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function Orders() {
  const { profile } = useAuth();
  const { settings } = useSettings();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      if (!profile || !supabase) {
        setLoading(false);
        return;
      }
      const { data, error: err } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });
      if (err) setError(err.message);
      else setOrders(data ?? []);
      setLoading(false);
    })();
  }, [profile?.id]);

  if (!profile)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          icon={<LogIn className="h-10 w-10" />}
          title="Sign in to view your orders"
          message="Your order history and tracking live here once you sign in."
          action={
            <Link
              to="/login"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Sign In
            </Link>
          }
        />
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Order History</p>
      <h1 className="mb-8 text-3xl text-white">My Orders</h1>

      {loading ? (
        <LoadingBlock label="Loading orders..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setLoading(true)} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-10 w-10" />}
          title="No orders yet"
          message="When you place your first order, it will show up here."
          action={
            <Link
              to="/shop"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/orders/${o.id}`}
              className="flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 transition hover:border-amber-400/40"
            >
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-700 text-amber-300">
                <Package className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-medium text-neutral-100">{o.order_number}</p>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] uppercase tracking-wider ${statusBadgeClass(o.status)}`}
                  >
                    {statusLabel(o.status)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  {new Date(o.created_at).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                  {' · '}
                  {o.order_items?.length ?? 0} {o.order_items?.length === 1 ? 'item' : 'items'}
                </p>
              </div>
              <span className="font-semibold text-amber-300">{formatPrice(o.total, settings.currency)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
