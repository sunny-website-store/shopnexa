import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCcw, Sparkles, PackageOpen } from 'lucide-react';
import { loadCatalog } from '@/lib/catalog';
import { HeroCarousel } from '@/components/HeroCarousel';
import { ProductCard } from '@/components/ProductCard';
import { LoadingBlock, EmptyState } from '@/components/States';
import type { Banner, Category, Product } from '@/lib/types';

const PERKS = [
  { icon: Truck, title: 'Free Shipping', text: 'Complimentary delivery on orders over $300' },
  { icon: ShieldCheck, title: 'Secure Checkout', text: 'Your payment and data stay protected' },
  { icon: RefreshCcw, title: 'Easy Returns', text: '30-day hassle-free return policy' },
  { icon: Sparkles, title: 'Curated Quality', text: 'Every piece hand-selected by our team' },
];

export function Home() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [latest, setLatest] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await loadCatalog();
        setBanners(data.banners);
        setCategories(data.categories);
        setFeatured(data.products.filter((p) => p.is_featured).slice(0, 8));
        setLatest(data.products.slice(0, 4));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load the store.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingBlock label="Preparing the boutique..." />;

  if (error)
    return (
      <div className="mx-auto max-w-xl px-6 py-24">
        <EmptyState
        icon={<PackageOpen className="h-10 w-10" />}
        title="We could not load the store"
        message={error}
      />
      </div>
    );

  return (
    <div>
      <HeroCarousel banners={banners} />

      {/* perks strip */}
      <section className="border-b border-neutral-800 bg-neutral-900/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div key={p.title} className="flex items-start gap-3">
              <p.icon className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-semibold text-neutral-100">{p.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">
                Collections
              </p>
              <h2 className="text-3xl text-white">Shop by Category</h2>
            </div>
            <Link
              to="/shop"
              className="hidden items-center gap-1.5 text-sm text-neutral-300 transition hover:text-amber-300 sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/shop?category=${c.slug}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-neutral-800"
              >
                {c.image_url && (
                  <img
                    src={c.image_url}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="font-heading text-lg text-white transition group-hover:text-amber-300">
                    {c.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* featured products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">
                Handpicked
              </p>
              <h2 className="text-3xl text-white">Featured Products</h2>
            </div>
            <Link
              to="/shop"
              className="hidden items-center gap-1.5 text-sm text-neutral-300 transition hover:text-amber-300 sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* editorial banner */}
      <section className="mx-auto my-14 max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-3xl border border-neutral-800">
          <img
            src="https://images.pexels.com/photos/30826568/pexels-photo-30826568.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt="Luxury still life"
            loading="lazy"
            className="h-72 w-full object-cover sm:h-96"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/70 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-start justify-center gap-4 p-8 sm:p-14">
            <h2 className="max-w-md text-3xl text-white sm:text-4xl">
              Gold Standard Service, <span className="gold-text-gradient">Every Time</span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
              From the first click to the unboxing, every ShopNexa order is treated like a
              masterpiece. Personal support, premium packaging and delivery you can track.
            </p>
            <Link
              to="/shop"
              className="mt-2 inline-block rounded-full gold-gradient px-7 py-2.5 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      </section>

      {/* new arrivals */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-4">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">
                Just Landed
              </p>
              <h2 className="text-3xl text-white">New Arrivals</h2>
            </div>
            <Link
              to="/shop"
              className="hidden items-center gap-1.5 text-sm text-neutral-300 transition hover:text-amber-300 sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
