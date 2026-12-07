import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, Users, Package, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/SettingsContext';
import { LoadingBlock, ErrorState } from '@/components/States';
import { formatPrice, type Order, type Product, type Profile } from '@/lib/types';
import { statusBadgeClass, statusLabel } from '@/pages/Orders';

interface Stats {
  revenue: number;
  orderCount: number;
  pendingCount: number;
  customerCount: number;
  productCount: number;
  lowStock: Product[];
  recentOrders: Order[];
}

export function Dashboard() {
  const { settings } = useSettings();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        supabase.from('orders').select('*, order_items(count)').order('created_at', { ascending: false }).limit(200),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id, name, stock, slug').order('stock').limit(6),
      ]);

      if (ordersRes.error || customersRes.error || productsRes.error) {
        setError(ordersRes.error?.message ?? customersRes.error?.message ?? productsRes.error?.message ?? 'Failed to load dashboard.');
        setLoading(false);
        return;
      }

      const orders = (ordersRes.data ?? []) as unknown as (Order & { order_items: { count: number }[] })[];
      const paid = orders.filter((o) => o.status !== 'cancelled');
      const revenue = paid.reduce((sum, o) => sum + Number(o.total), 0);
      const pendingCount = orders.filter((o) => o.status === 'pending').length;

      setStats({
        revenue,
        orderCount: orders.length,
        pendingCount,
        customerCount: customersRes.count ?? 0,
        productCount: 0,
        lowStock: ((productsRes.data ?? []) as Product[]).filter((p) => p.stock <= 5),
        recentOrders: orders.slice(0, 5),
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <LoadingBlock label="Loading dashboard..." />;
  if (error || !stats) return <ErrorState message={error || 'Failed to load dashboard.'} onRetry={() => setLoading(true)} />;

  const cards = [
    { icon: DollarSign, label: 'Total Revenue', value: formatPrice(stats.revenue, settings.currency) },
    { icon: ShoppingCart, label: 'Orders', value: String(stats.orderCount), sub: `${stats.pendingCount} pending` },
    { icon: Users, label: 'Customers', value: String(stats.customerCount) },
    { icon: Package, label: 'Products', value: String(stats.productCount) },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl text-white">Dashboard</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-xs uppercase tracking-wider text-neutral-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-amber-300">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs text-amber-300 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-neutral-500">No orders yet.</p>
          ) : (
            <div className="divide-y divide-neutral-800">
              {stats.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm text-neutral-200">{o.order_number}</p>
                    <p className="text-xs text-neutral-500">{o.profiles?.email ?? o.shipping_address?.email ?? ''}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] uppercase ${statusBadgeClass(o.status)}`}>
                      {statusLabel(o.status)}
                    </span>
                    <span className="text-sm text-amber-300">{formatPrice(o.total, settings.currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg text-white">Low Stock</h2>
            <Link to="/admin/inventory" className="inline-flex items-center gap-1 text-xs text-amber-300 hover:underline">
              Manage inventory <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {stats.lowStock.length === 0 ? (
            <p className="py-6 text-center text-sm text-neutral-500">All products are well stocked.</p>
          ) : (
            <div className="divide-y divide-neutral-800">
              {stats.lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <p className="text-sm text-neutral-200">{p.name}</p>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs ${
                      p.stock === 0
                        ? 'border-red-900/60 bg-red-950/40 text-red-300'
                        : 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
