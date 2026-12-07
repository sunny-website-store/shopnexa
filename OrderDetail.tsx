import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Package, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, EmptyState, ErrorState, Spinner } from '@/components/States';
import { formatPrice, type Order } from '@/lib/types';
import { statusBadgeClass, statusLabel } from './Orders';

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { settings } = useSettings();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    (async () => {
      if (!profile || !id || !supabase) {
        setLoading(false);
        return;
      }
      const { data, error: err } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', id)
        .maybeSingle();
      if (err) setError(err.message);
      else if (!data) setError('Order not found.');
      else setOrder(data);
      setLoading(false);
    })();
  }, [profile?.id, id]);

  if (!profile)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          title="Sign in to view this order"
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

  if (loading) return <LoadingBlock label="Loading order..." />;
  if (error || !order)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <ErrorState message={error || 'Order not found.'} onRetry={() => setLoading(true)} />
      </div>
    );

  const addr = order.shipping_address ?? ({} as Record<string, string>);
  const canCancel = order.status === 'pending';

  const cancelOrder = async () => {
    if (!canCancel || !supabase) return;
    setCancelling(true);
    setCancelError('');
    const { error: err } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', order.id)
      .eq('status', 'pending');
    if (err) setCancelError('Could not cancel this order. Please try again.');
    else setOrder({ ...order, status: 'cancelled' });
    setCancelling(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link
        to="/orders"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-neutral-400 transition hover:text-amber-300"
      >
        <ChevronLeft className="h-4 w-4" /> All Orders
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl text-white">{order.order_number}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Placed{' '}
            {new Date(order.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wider ${statusBadgeClass(order.status)}`}
        >
          {statusLabel(order.status)}
        </span>
      </div>

      {cancelError && (
        <p className="mb-6 rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {cancelError}
        </p>
      )}

      <div className="mb-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
        <h2 className="mb-4 font-heading text-base text-white">Items</h2>
        <div className="divide-y divide-neutral-800">
          {(order.order_items ?? []).map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                {item.image_url && <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-100">{item.name}</p>
                <p className="text-xs text-neutral-500">
                  {item.quantity} × {formatPrice(item.price, settings.currency)}
                </p>
              </div>
              <span className="text-sm text-neutral-200">
                {formatPrice(Number(item.price) * item.quantity, settings.currency)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-3 font-heading text-base text-white">Shipping Address</h2>
          <div className="space-y-0.5 text-sm text-neutral-400">
            <p className="text-neutral-200">{addr.full_name}</p>
            {addr.address_line1 && <p>{addr.address_line1}</p>}
            {addr.address_line2 && <p>{addr.address_line2}</p>}
            <p>{[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}</p>
            {addr.country && <p>{addr.country}</p>}
            {addr.phone && <p className="pt-1 text-neutral-500">{addr.phone}</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-3 font-heading text-base text-white">Payment Summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-400">Subtotal</dt>
              <dd className="text-neutral-200">{formatPrice(order.subtotal, settings.currency)}</dd>
            </div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between">
                <dt className="text-neutral-400">Discount {order.coupon_code && `(${order.coupon_code})`}</dt>
                <dd className="text-green-400">-{formatPrice(order.discount, settings.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-neutral-400">Shipping</dt>
              <dd className="text-neutral-200">
                {Number(order.shipping_fee) === 0 ? (
                  <span className="text-green-400">Free</span>
                ) : (
                  formatPrice(order.shipping_fee, settings.currency)
                )}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-800 pt-2 font-semibold">
              <dt className="text-white">Total</dt>
              <dd className="text-amber-300">{formatPrice(order.total, settings.currency)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs capitalize text-neutral-500">
            Payment method: {order.payment_method.replace('_', ' ')}
          </p>
        </div>
      </div>

      {canCancel && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={cancelOrder}
            disabled={cancelling}
            className="inline-flex items-center gap-2 rounded-full border border-red-900/60 px-6 py-2.5 text-sm text-red-300 transition hover:bg-red-950/40 disabled:opacity-60"
          >
            {cancelling ? <Spinner className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            Cancel Order
          </button>
        </div>
      )}
    </div>
  );
}
