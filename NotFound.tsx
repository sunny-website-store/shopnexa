import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-28 text-center">
      <p className="mb-4 text-7xl font-bold gold-gradient bg-clip-text text-transparent">404</p>
      <h1 className="mb-3 text-2xl text-white">Page Not Found</h1>
      <p className="mb-8 text-sm text-neutral-400">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
        >
          <Home className="h-4 w-4" /> Go Home
        </Link>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-6 py-2.5 text-sm text-neutral-300 transition hover:border-amber-400/50 hover:text-amber-300"
        >
          <Search className="h-4 w-4" /> Browse Shop
        </Link>
      </div>
    </div>
  );
}
