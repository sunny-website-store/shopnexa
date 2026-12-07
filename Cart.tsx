import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useSettings } from '@/lib/SettingsContext';
import { EmptyState } from '@/components/States';
import { formatPrice } from '@/lib/types';

export function Cart() {
  const { lines, subtotal, setQuantity, remove } = useCart();
  const { settings } = useSettings();

  const shipping =
    subtotal === 0 || (settings.free_shipping_threshold > 0 && subtotal >= settings.free_shipping_threshold)
      ? 0
      : settings.shipping_fee;
  const total = subtotal + shipping;

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          icon={<ShoppingBag className="h-10 w-10" />}
          title="Your cart is empty"
          message="Discover our latest arrivals and find something you love."
          action={
            <Link
              to="/shop"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Start Shopping
            </Link>
          }
        />
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-3xl text-white">Your Cart</h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-900/50">
            {lines.map(({ product, quantity }) => (
              <div key={product.id} className="flex gap-4 p-4">
                <Link
                  to={`/product/${product.slug}`}
                  className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-800"
                >
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-neutral-600">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/product/${product.slug}`}
                        className="font-heading text-base text-neutral-100 transition hover:text-amber-200"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-sm text-neutral-500">
                        {formatPrice(product.price, settings.currency)} each
                      </p>
                    </div>
                    <span className="font-semibold text-amber-300">
                      {formatPrice(Number(product.price) * quantity, settings.currency)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-neutral-700">
                      <button
                        onClick={() => setQuantity(product.id, quantity - 1)}
                        className="p-2 text-neutral-300 transition hover:text-amber-300"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm">{quantity}</span>
                      <button
                        onClick={() => setQuantity(product.id, quantity + 1)}
                        className="p-2 text-neutral-300 transition hover:text-amber-300"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => remove(product.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-500 transition hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-1.5 text-sm text-neutral-400 transition hover:text-amber-300"
          >
            Continue shopping
          </Link>
        </div>

        <aside className="h-fit rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="mb-5 font-heading text-lg text-white">Order Summary</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-400">Subtotal</dt>
              <dd className="text-neutral-200">{formatPrice(subtotal, settings.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-400">Shipping</dt>
              <dd className="text-neutral-200">
                {shipping === 0 ? (
                  <span className="text-green-400">Free</span>
                ) : (
                  formatPrice(shipping, settings.currency)
                )}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-800 pt-3 text-base font-semibold">
              <dt className="text-white">Total</dt>
              <dd className="text-amber-300">{formatPrice(total, settings.currency)}</dd>
            </div>
          </dl>

          {settings.free_shipping_threshold > 0 && subtotal < settings.free_shipping_threshold && (
            <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
              Spend {formatPrice(settings.free_shipping_threshold - subtotal, settings.currency)} more for free
              shipping.
            </p>
          )}

          <Link
            to="/checkout"
            className="mt-6 flex items-center justify-center gap-2 rounded-full gold-gradient px-6 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110"
          >
            Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
