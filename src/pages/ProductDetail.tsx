import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Star,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { loadProductBySlug } from '@/lib/catalog';
import { SAMPLE_PRODUCTS } from '@/lib/sampleData';
import { useCart } from '@/lib/CartContext';
import { useWishlist } from '@/lib/WishlistContext';
import { useAuth } from '@/lib/AuthContext';
import { useSettings } from '@/lib/SettingsContext';
import { ProductCard } from '@/components/ProductCard';
import { LoadingBlock, EmptyState } from '@/components/States';
import { formatPrice, type Product } from '@/lib/types';

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const wishlist = useWishlist();
  const { profile } = useAuth();
  const { settings } = useSettings();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      setLoading(true);
      setError('');
      setQty(1);
      setActiveImage(0);
      setAdded(false);

      try {
        const data = await loadProductBySlug(slug);
        if (!data) {
          setError('Product not found.');
        } else {
          setProduct(data);
          if (data.category_id) {
            if (supabase) {
              const { data: rel } = await supabase
                .from('products')
                .select('*, categories(name, slug)')
                .eq('is_active', true)
                .eq('category_id', data.category_id)
                .neq('id', data.id)
                .limit(4);
              setRelated(rel ?? []);
            } else {
              setRelated(
                SAMPLE_PRODUCTS.filter((p) => p.category_id === data.category_id && p.id !== data.id).slice(0, 4)
              );
            }
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong.');
      }
      setLoading(false);
    })();
  }, [slug]);

  if (loading) return <LoadingBlock label="Loading product..." />;
  if (error || !product)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          title={error === 'Product not found.' ? 'Product not found' : 'Something went wrong'}
          message={error}
          action={
            <Link
              to="/shop"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Back to Shop
            </Link>
          }
        />
      </div>
    );

  const images = product.images?.length ? product.images : [''];
  const onSale =
    product.compare_at_price && Number(product.compare_at_price) > Number(product.price);
  const outOfStock = product.stock <= 0;
  const wished = wishlist.has(product.id);

  const handleAdd = () => {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlist = () => {
    if (profile) wishlist.toggle(product.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Link
        to="/shop"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-neutral-400 transition hover:text-amber-300"
      >
        <ChevronLeft className="h-4 w-4" /> Back to Shop
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-800">
            {images[activeImage] ? (
              <img src={images[activeImage]} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-neutral-600">No image</div>
            )}
            {onSale && (
              <span className="absolute left-4 top-4 rounded-full gold-gradient px-3 py-1 text-xs font-bold text-neutral-950">
                Save {Math.round((1 - Number(product.price) / Number(product.compare_at_price!)) * 100)}%
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square w-20 overflow-hidden rounded-xl border-2 transition ${
                    i === activeImage ? 'border-amber-400' : 'border-neutral-800 hover:border-neutral-600'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div>
          {product.categories && (
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-amber-300">
              {product.categories.name}
            </p>
          )}
          <h1 className="mb-3 text-3xl text-white sm:text-4xl">{product.name}</h1>

          <div className="mb-5 flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(Number(product.rating))
                      ? 'text-amber-300'
                      : 'text-neutral-700'
                  }`}
                  fill="currentColor"
                />
              ))}
            </div>
            <span className="text-sm text-neutral-400">
              {Number(product.rating).toFixed(1)} · {product.sku || 'In boutique'}
            </span>
          </div>

          <div className="mb-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-amber-300">
              {formatPrice(product.price, settings.currency)}
            </span>
            {onSale && (
              <span className="text-lg text-neutral-500 line-through">
                {formatPrice(product.compare_at_price!, settings.currency)}
              </span>
            )}
          </div>

          <p className="mb-6 leading-relaxed text-neutral-300">{product.description}</p>

          <div className="mb-6">
            {outOfStock ? (
              <p className="inline-block rounded-full border border-red-800/60 bg-red-950/40 px-4 py-1.5 text-sm text-red-300">
                Out of stock
              </p>
            ) : product.stock <= 5 ? (
              <p className="inline-block rounded-full border border-amber-500/50 bg-amber-500/10 px-4 py-1.5 text-sm text-amber-300">
                Only {product.stock} left — order soon
              </p>
            ) : (
              <p className="inline-block rounded-full border border-green-800/60 bg-green-950/30 px-4 py-1.5 text-sm text-green-300">
                In stock · {product.stock} available
              </p>
            )}
          </div>

          {!outOfStock && (
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-neutral-700">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-3 text-neutral-300 transition hover:text-amber-300"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="p-3 text-neutral-300 transition hover:text-amber-300"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-2 rounded-full gold-gradient px-8 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 sm:flex-none"
              >
                <ShoppingBag className="h-4 w-4" />
                {added ? 'Added to Cart' : 'Add to Cart'}
              </button>
              {profile && (
                <button
                  onClick={handleWishlist}
                  aria-label="Toggle wishlist"
                  className={`rounded-full border p-3 transition ${
                    wished
                      ? 'border-amber-400 bg-amber-400 text-neutral-950'
                      : 'border-neutral-700 text-neutral-300 hover:border-amber-400 hover:text-amber-300'
                  }`}
                >
                  <Heart className="h-5 w-5" fill={wished ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>
          )}

          {!profile && !outOfStock && (
            <p className="mb-6 text-sm text-neutral-500">
             {' '}
              <Link to="/login" className="text-amber-300 underline-offset-2 hover:underline">
                Sign in
              </Link>{' '}
              to save this item to your wishlist.
            </p>
          )}

          <div className="grid gap-4 border-t border-neutral-800 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 text-amber-300" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-neutral-200">Free shipping over {formatPrice(settings.free_shipping_threshold, settings.currency)}</p>
                <p className="text-xs text-neutral-500">Tracked delivery, 3-7 business days</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-amber-300" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-neutral-200">Secure purchase</p>
                <p className="text-xs text-neutral-500">30-day returns, buyer protection</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-2xl text-white">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
