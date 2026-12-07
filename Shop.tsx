import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, SearchX } from 'lucide-react';
import { supabase, dbConfigured } from '@/lib/supabase';
import { loadCatalog } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { LoadingBlock, EmptyState, ErrorState } from '@/components/States';
import type { Category, Product } from '@/lib/types';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'name', label: 'Name A-Z' },
] as const;

type SortValue = (typeof SORTS)[number]['value'];

export function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const q = params.get('q') ?? '';
  const categorySlug = params.get('category') ?? '';
  const sort = (params.get('sort') ?? 'newest') as SortValue;
  const [search, setSearch] = useState(q);

  useEffect(() => setSearch(q), [q]);

  const activeCategory = categories.find((c) => c.slug === categorySlug) ?? null;

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        if (!dbConfigured || !supabase) {
          const { categories: cats, products: prods } = await loadCatalog();
          setCategories(cats);
          setProducts(prods);
          setLoading(false);
          return;
        }
        const catRes = await supabase.from('categories').select('*').order('created_at');
        if (catRes.error) throw catRes.error;
        const cats = catRes.data ?? [];
        setCategories(cats);

        const cat = cats.find((c) => c.slug === categorySlug);
        let query = supabase
          .from('products')
          .select('*, categories(name, slug)')
          .eq('is_active', true);
        if (cat) query = query.eq('category_id', cat.id);

        const { data, error: err } = await query.order('created_at', { ascending: false });
        if (err) throw err;
        setProducts(data ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load products.');
      } finally {
        setLoading(false);
      }
    })();
  }, [categorySlug]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle) ||
          (p.sku ?? '').toLowerCase().includes(needle)
      );
    }
    switch (sort) {
      case 'price_asc':
        list.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price_desc':
        list.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'rating':
        list.sort((a, b) => Number(b.rating) - Number(a.rating));
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return list;
  }, [products, q, sort]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">
          {activeCategory ? 'Collection' : 'The Boutique'}
        </p>
        <h1 className="text-3xl text-white sm:text-4xl">
          {activeCategory ? activeCategory.name : q ? `Results for "${q}"` : 'All Products'}
        </h1>
        {activeCategory?.description && (
          <p className="mt-2 max-w-xl text-sm text-neutral-400">{activeCategory.description}</p>
        )}
      </div>

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setParam('category', '')}
            className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
              !categorySlug
                ? 'gold-gradient text-neutral-950'
                : 'border border-neutral-700 text-neutral-300 hover:border-amber-400/50 hover:text-amber-300'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setParam('category', c.slug)}
              className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
                categorySlug === c.slug
                  ? 'gold-gradient text-neutral-950'
                  : 'border border-neutral-700 text-neutral-300 hover:border-amber-400/50 hover:text-amber-300'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setParam('q', search.trim())}
            placeholder="Search products..."
            className="input-dark sm:w-56"
          />
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="input-dark sm:w-48"
              aria-label="Sort products"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="Loading products..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setParams(params)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-10 w-10" />}
          title="No products found"
          message={
            q
              ? `Nothing matches "${q}". Try a different search or browse all products.`
              : 'This category is empty for now. Check back soon for new arrivals.'
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-neutral-500">
            {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
          </p>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
