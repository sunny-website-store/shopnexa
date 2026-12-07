import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { LoadingBlock, ErrorState, EmptyState, Spinner } from '@/components/States';
import type { Product } from '@/lib/types';

export function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [updates, setUpdates] = useState<Record<string, number>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase.from('products').select('id, name, slug, stock, sku, images, is_active').order('name');
    if (err) setError(err.message);
    else setProducts((data ?? []) as Product[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const setStock = (id: string, stock: number) => {
    setUpdates((prev) => ({ ...prev, [id]: Math.max(0, stock) }));
  };

  const saveStock = async (p: Product) => {
    const stock = updates[p.id];
    if (stock === undefined || !supabase) return;
    setSavingId(p.id);
    const { error: err } = await supabase.from('products').update({ stock }).eq('id', p.id);
    if (!err) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock } : x)));
      setUpdates((prev) => {
        const next = { ...prev };
        delete next[p.id];
        return next;
      });
    }
    setSavingId(null);
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const dirtyCount = Object.keys(updates).length;

  return (
    <div>
      <h1 className="mb-2 text-2xl text-white">Inventory</h1>
      <p className="mb-6 text-sm text-neutral-400">Adjust stock levels. Changes apply per product.</p>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <LoadingBlock label="Loading inventory..." />
      ) : (
        <>
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-dark w-full pl-10"
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No products" message="Add products first to manage their stock." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-800">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-neutral-800 bg-neutral-900/80 text-left text-xs uppercase tracking-wider text-neutral-500">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3 w-40">Stock</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800 bg-neutral-900/40">
                  {filtered.map((p) => {
                    const current = updates[p.id] ?? p.stock;
                    const dirty = updates[p.id] !== undefined && updates[p.id] !== p.stock;
                    return (
                      <tr key={p.id} className="transition hover:bg-neutral-900/80">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                              {p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <span className="font-medium text-neutral-100">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-neutral-500">{p.sku || '—'}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            value={current}
                            onChange={(e) => setStock(p.id, parseInt(e.target.value, 10) || 0)}
                            className={`input-dark w-24 ${current <= 5 ? 'text-amber-300' : ''}`}
                            aria-label={`Stock for ${p.name}`}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => saveStock(p)}
                            disabled={!dirty || savingId === p.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 px-4 py-1.5 text-xs text-amber-300 transition hover:bg-amber-400 hover:text-neutral-950 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-amber-300"
                          >
                            {savingId === p.id && <Spinner className="h-3 w-3" />}
                            Save
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
