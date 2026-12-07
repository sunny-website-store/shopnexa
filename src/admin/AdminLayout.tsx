import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  Image,
  Ticket,
  Boxes,
  Settings,
  LogOut,
  Store,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Spinner } from '@/components/States';

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/categories', icon: Tags, label: 'Categories' },
  { to: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/banners', icon: Image, label: 'Banners' },
  { to: '/admin/coupons', icon: Ticket, label: 'Coupons' },
  { to: '/admin/inventory', icon: Boxes, label: 'Inventory' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-neutral-950">
      {/* sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-neutral-800 bg-neutral-900/95 backdrop-blur transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-neutral-800 px-5">
          <Link to="/admin" className="font-heading text-lg font-semibold tracking-wider text-amber-300">
            SHOPNEXA <span className="text-neutral-500">Admin</span>
          </Link>
          <button onClick={() => setOpen(false)} className="text-neutral-400 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-amber-400/10 text-amber-300'
                    : 'text-neutral-400 hover:bg-neutral-800/70 hover:text-neutral-200'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-neutral-800 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400/10 text-sm font-semibold text-amber-300">
              {(profile?.full_name || profile?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-neutral-200">{profile?.full_name || 'Admin'}</p>
              <p className="truncate text-xs text-neutral-500">{profile?.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-neutral-700 py-2 text-xs text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
            >
              <Store className="h-3.5 w-3.5" /> View Store
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-2 text-xs text-neutral-300 transition hover:border-red-800 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" /> Exit
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-neutral-950/60 lg:hidden" onClick={() => setOpen(false)} />}

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-neutral-800 bg-neutral-950/90 px-5 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="text-neutral-300" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-heading text-base font-semibold tracking-wider text-amber-300">ShopNexa Admin</span>
        </header>
        <main className="flex-1 p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function AdminLoading() {
  return <Spinner className="h-6 w-6 text-amber-300" />;
}
