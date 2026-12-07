import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useCart } from '@/lib/CartContext';
import { useWishlist } from '@/lib/WishlistContext';
import { useAuth } from '@/lib/AuthContext';
import { useSettings } from '@/lib/SettingsContext';
import { formatPrice } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const { profile } = useAuth();
  const { settings } = useSettings();

  const image = product.images?.[0] ?? '';
  const onSale = product.compare_at_price && Number(product.compare_at_price) > Number(product.price);
  const discountPct = onSale
    ? Math.round((1 - Number(product.price) / Number(product.compare_at_price)) * 100)
    : 0;
  const outOfStock = product.stock <= 0;
  const wished = wishlist.has(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!profile) return;
    wishlist.toggle(product.id);
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/70 transition duration-300 hover:border-amber-400/40 hover:shadow-[0_0_30px_rgba(212,175,55,0.08)]">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-neutral-800">
          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-neutral-600">
              <ShoppingBag className="h-10 w-10" />
            </div>
          )}
          {onSale && (
            <span className="absolute left-3 top-3 rounded-full gold-gradient px-2.5 py-1 text-[11px] font-bold text-neutral-950">
              -{discountPct}%
            </span>
          )}
          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-neutral-950/70">
              <span className="rounded-full border border-neutral-600 px-4 py-1.5 text-xs uppercase tracking-widest text-neutral-300">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      {profile && (
        <button
          onClick={handleWishlist}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur transition ${
            wished
              ? 'bg-amber-400 text-neutral-950'
              : 'bg-neutral-950/50 text-neutral-300 hover:bg-neutral-950/80 hover:text-amber-300'
          }`}
        >
          <Heart className="h-4 w-4" fill={wished ? 'currentColor' : 'none'} />
        </button>
      )}

      <div className="p-4">
        {product.categories && (
          <p className="mb-1 text-[11px] uppercase tracking-widest text-neutral-500">
            {product.categories.name}
          </p>
        )}
        <Link to={`/product/${product.slug}`}>
          <h3 className="mb-1.5 truncate font-heading text-base text-neutral-100 transition group-hover:text-amber-200">
            {product.name}
          </h3>
        </Link>
        <div className="mb-3 flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 text-amber-300" fill="currentColor" />
          <span className="text-xs text-neutral-400">{Number(product.rating).toFixed(1)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-amber-300">
              {formatPrice(product.price, settings.currency)}
            </span>
            {onSale && (
              <span className="text-xs text-neutral-500 line-through">
                {formatPrice(product.compare_at_price!, settings.currency)}
              </span>
            )}
          </div>
          <button
            onClick={() => add(product)}
            disabled={outOfStock}
            aria-label="Add to cart"
            className="rounded-full border border-amber-400/40 p-2 text-amber-300 transition hover:bg-amber-400 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-amber-300"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
