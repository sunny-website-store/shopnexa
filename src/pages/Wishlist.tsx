import { Link } from 'react-router-dom';
import { Heart, LogIn } from 'lucide-react';
import { useWishlist } from '@/lib/WishlistContext';
import { useAuth } from '@/lib/AuthContext';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, LoadingBlock } from '@/components/States';

export function Wishlist() {
  const { profile } = useAuth();
  const { items, loading } = useWishlist();

  if (!profile)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
          icon={<LogIn className="h-10 w-10" />}
          title="Sign in to view your wishlist"
          message="Save your favorite pieces and find them here whenever you return."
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

  const products = items.map((i) => i.products).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Saved Items</p>
      <h1 className="mb-8 text-3xl text-white">My Wishlist</h1>

      {loading ? (
        <LoadingBlock label="Loading wishlist..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-10 w-10" />}
          title="Your wishlist is empty"
          message="Tap the heart on any product to save it for later."
          action={
            <Link
              to="/shop"
              className="mt-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
            >
              Discover Products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
