import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Tag, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { useSettings } from '@/lib/SettingsContext';
import { EmptyState, Spinner } from '@/components/States';
import { formatPrice, type Coupon, type ShippingAddress } from '@/lib/types';

const EMPTY_ADDRESS: ShippingAddress = {
  full_name: '',
  email: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: '',
};

export function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { profile } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponChecking, setCouponChecking] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setAddress((prev) => ({
        ...prev,
        full_name: prev.full_name || profile.full_name,
        email: prev.email || profile.email,
        phone: prev.phone || profile.phone,
      }));
    }
  }, [profile?.id]);

  const shipping =
    settings.free_shipping_threshold > 0 && subtotal >= settings.free_shipping_threshold
      ? 0
      : settings.shipping_fee;

  const discount = useMemo(() => {
    if (!coupon) return 0;
    return coupon.type === 'percent'
      ? (subtotal * Number(coupon.value)) / 100
      : Math.min(Number(coupon.value), subtotal);
  }, [coupon, subtotal]);

  const total = Math.max(0, subtotal - discount) + shipping;

  const applyCoupon = async () => {
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    if (!supabase) {
      setCouponError('Coupons are unavailable in this demo mode.');
      return;
    }
    setCouponChecking(true);
    const { data, error: err } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code)
      .eq('is_active', true)
      .maybeSingle();
    setCouponChecking(false);
    if (err || !data) {
      setCoupon(null);
      setCouponError('This coupon code is not valid.');
      return;
    }
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      setCoupon(null);
      setCouponError('This coupon has expired.');
      return;
    }
    if (data.usage_limit !== null && data.used_count >= data.usage_limit) {
      setCoupon(null);
      setCouponError('This coupon has reached its usage limit.');
      return;
    }
    if (subtotal < Number(data.min_order)) {
      setCoupon(null);
      setCouponError(`This coupon requires a minimum order of ${formatPrice(data.min_order, settings.currency)}.`);
      return;
    }
    setCoupon(data);
  };

  const setField = (key: keyof ShippingAddress) => (value: string) =>
    setAddress((prev) => ({ ...prev, [key]: value }));

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) {
      navigate('/login');
      return;
    }
    setPlacing(true);
    setError('');

    if (!supabase) {
      setError('Placing orders is unavailable in this demo mode.');
      setPlacing(false);
      return;
    }

    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .insert({
        user_id: profile.id,
        subtotal,
        discount,
        shipping_fee: shipping,
        total,
        coupon_code: coupon?.code ?? '',
        shipping_address: address,
        payment_method: paymentMethod,
      })
      .select('id')
      .single();

    if (orderErr || !orderData) {
      setError('Could not place your order. Please try again.');
      setPlacing(false);
      return;
    }

    const items = lines.map((l) => ({
      order_id: orderData.id,
      product_id: l.product.id,
      name: l.product.name,
      image_url: l.product.images?.[0] ?? '',
      price: l.product.price,
      quantity: l.quantity,
    }));
    const { error: itemsErr } = await supabase.from('order_items').insert(items);

    if (itemsErr) {
      setError('Your order was created but the items could not be saved. Please contact support.');
      setPlacing(false);
      return;
    }

    if (coupon) {
      await supabase
        .from('coupons')
        .update({ used_count: coupon.used_count + 1 })
        .eq('id', coupon.id);
    }

    clear();
    navigate(`/orders/${orderData.id}?placed=1`);
  };

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          icon={<ShoppingBag className="h-10 w-10" />}
          title="Nothing to check out"
          message="Add some products to your cart first."
          action={
            <Link
              to="/shop"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Browse Shop
            </Link>
          }
        />
      </div>
    );

  const inputCls = 'input-dark w-full';

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-3xl text-white">Checkout</h1>

      {!profile && (
        <p className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          You need an account to place an order.{' '}
          <Link to="/login" className="underline">
            Sign in
          </Link>{' '}
          or{' '}
          <Link to="/signup" className="underline">
            create one
          </Link>
          .
        </p>
      )}

      <form onSubmit={placeOrder} className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
            <h2 className="mb-5 font-heading text-lg text-white">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Full Name</span>
                <input required value={address.full_name} onChange={(e) => setField('full_name')(e.target.value)} className={inputCls} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Email</span>
                <input required type="email" value={address.email} onChange={(e) => setField('email')(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Phone</span>
                <input required value={address.phone} onChange={(e) => setField('phone')(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Country</span>
                <input required value={address.country} onChange={(e) => setField('country')(e.target.value)} className={inputCls} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Address Line 1</span>
                <input required value={address.address_line1} onChange={(e) => setField('address_line1')(e.target.value)} className={inputCls} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Address Line 2 (optional)</span>
                <input value={address.address_line2} onChange={(e) => setField('address_line2')(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">City</span>
                <input required value={address.city} onChange={(e) => setField('city')(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">State / Region</span>
                <input value={address.state} onChange={(e) => setField('state')(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Postal Code</span>
                <input value={address.postal_code} onChange={(e) => setField('postal_code')(e.target.value)} className={inputCls} />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
            <h2 className="mb-5 font-heading text-lg text-white">Payment Method</h2>
            <div className="space-y-3">
              {settings.cod_enabled && (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-700 p-4 transition hover:border-amber-400/50 has-[:checked]:border-amber-400 has-[:checked]:bg-amber-400/5">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-amber-400"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-100">Cash on Delivery</p>
                    <p className="text-xs text-neutral-500">Pay in cash when your order arrives</p>
                  </div>
                </label>
              )}
              {settings.bank_transfer_enabled && (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-700 p-4 transition hover:border-amber-400/50 has-[:checked]:border-amber-400 has-[:checked]:bg-amber-400/5">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="accent-amber-400"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-100">Bank Transfer</p>
                    <p className="text-xs text-neutral-500">
                      Transfer to {settings.payment_bank_name || 'our bank account'} — details shown after ordering
                    </p>
                  </div>
                </label>
              )}
            </div>
            {paymentMethod === 'bank_transfer' && settings.payment_instructions && (
              <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4 text-sm text-neutral-300">
                <p className="mb-2 font-medium text-amber-300">Bank Details</p>
                {settings.payment_account_name && <p>Account name: {settings.payment_account_name}</p>}
                {settings.payment_bank_name && <p>Bank: {settings.payment_bank_name}</p>}
                {settings.payment_account_number && <p>Account number: {settings.payment_account_number}</p>}
                {settings.payment_instructions && <p className="mt-2 text-xs text-neutral-500">{settings.payment_instructions}</p>}
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="font-heading text-lg text-white">Order Summary</h2>

          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {lines.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3">
                <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                  {product.images?.[0] && (
                    <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm text-neutral-200">{product.name}</p>
                  <p className="text-xs text-neutral-500">Qty {quantity}</p>
                </div>
                <span className="text-sm text-neutral-300">
                  {formatPrice(Number(product.price) * quantity, settings.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-800 pt-4">
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code"
                className="input-dark flex-1 uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={couponChecking}
                className="inline-flex items-center rounded-full border border-amber-400/40 px-4 text-sm text-amber-300 transition hover:bg-amber-400 hover:text-neutral-950 disabled:opacity-60"
              >
                {couponChecking ? <Spinner className="h-4 w-4" /> : <Tag className="h-4 w-4" />}
              </button>
            </div>
            {coupon && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-green-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> {coupon.code} applied
                <button
                  type="button"
                  onClick={() => {
                    setCoupon(null);
                    setCouponCode('');
                  }}
                  className="text-neutral-500 underline hover:text-neutral-300"
                >
                  remove
                </button>
              </p>
            )}
            {couponError && <p className="mt-2 text-xs text-red-400">{couponError}</p>}
          </div>

          <dl className="space-y-2 border-t border-neutral-800 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-400">Subtotal</dt>
              <dd className="text-neutral-200">{formatPrice(subtotal, settings.currency)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-neutral-400">Discount</dt>
                <dd className="text-green-400">-{formatPrice(discount, settings.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-neutral-400">Shipping</dt>
              <dd className="text-neutral-200">
                {shipping === 0 ? <span className="text-green-400">Free</span> : formatPrice(shipping, settings.currency)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-800 pt-2 text-base font-semibold">
              <dt className="text-white">Total</dt>
              <dd className="text-amber-300">{formatPrice(total, settings.currency)}</dd>
            </div>
          </dl>

          {error && (
            <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{error}</p>
          )}

          <button
            type="submit"
            disabled={placing || !profile}
            className="flex w-full items-center justify-center gap-2 rounded-full gold-gradient px-6 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {placing && <Spinner className="h-4 w-4" />}
            {placing ? 'Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
