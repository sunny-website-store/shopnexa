import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/CartContext';
import { useWishlist } from '@/lib/WishlistContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { profile, signOut } = useAuth();
  const { count } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setAccountOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all ${
        scrolled
          ? 'border-neutral-800 bg-neutral-950/95 backdrop-blur'
          : 'border-transparent bg-neutral-950'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            className="rounded-lg p-2 text-neutral-300 hover:bg-neutral-800 lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Logo />
        </div>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm uppercase tracking-widest transition hover:text-amber-300 ${
                  isActive ? 'text-amber-300' : 'text-neutral-300'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search products"
            className="rounded-full p-2.5 text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative rounded-full p-2.5 text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full gold-gradient text-[10px] font-bold text-neutral-950">
                {count}
              </span>
            )}
          </Link>

          {profile && (
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative hidden rounded-full p-2.5 text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300 sm:block"
            >
              <Heart className="h-5 w-5" />
              {wishlist.productIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full gold-gradient text-[10px] font-bold text-neutral-950">
                  {wishlist.productIds.length}
                </span>
              )}
            </Link>
          )}

          <div className="relative">
            {profile ? (
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full p-1.5 pr-3 text-neutral-300 transition hover:bg-neutral-800"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full gold-gradient text-sm font-bold text-neutral-950">
                  {(profile.full_name || profile.email)[0].toUpperCase()}
                </span>
                <span className="hidden max-w-[100px] truncate text-sm md:block">
                  {profile.full_name || profile.email}
                </span>
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-full p-2.5 text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300"
                aria-label="Sign in"
              >
                <User className="h-5 w-5" />
              </Link>
            )}

            {accountOpen && profile && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setAccountOpen(false)} />
                <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 py-1.5 shadow-xl">
                  <div className="border-b border-neutral-800 px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-neutral-200">{profile.email}</p>
                    <p className="text-xs text-neutral-500">
                      {profile.is_admin ? 'Administrator' : 'Customer'}
                    </p>
                  </div>
                  <Link
                    to="/account"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300"
                  >
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-amber-300"
                  >
                    <ShoppingBag className="h-4 w-4" /> My Orders
                  </Link>
                  {profile.is_admin && (
                    <Link
                      to="/admin"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-amber-300 transition hover:bg-neutral-800"
                    >
                      <LayoutDashboard className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 transition hover:bg-neutral-800"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-neutral-800 bg-neutral-950 py-3">
          <form onSubmit={submitSearch} className="mx-auto flex max-w-7xl gap-2 px-6">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for watches, bags, jewelry..."
              className="input-dark flex-1"
            />
            <button
              type="submit"
              className="rounded-lg gold-gradient px-6 text-sm font-semibold text-neutral-950 transition hover:brightness-110"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav className="border-t border-neutral-800 bg-neutral-950 px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm uppercase tracking-widest transition ${
                    isActive
                      ? 'bg-neutral-800/60 text-amber-300'
                      : 'text-neutral-300 hover:bg-neutral-800/50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {profile && (
              <NavLink
                to="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm uppercase tracking-widest text-neutral-300 hover:bg-neutral-800/50"
              >
                Wishlist
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
