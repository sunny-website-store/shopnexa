import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { PageLoader } from '@/components/States';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !profile) {
      window.history.replaceState(null, '', '/admin/login');
      window.location.assign('/admin/login');
    }
  }, [loading, profile]);

  if (loading) return <PageLoader />;

  if (!profile)
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6">
        <div className="max-w-sm text-center">
          <ShieldAlert className="mx-auto mb-4 h-10 w-10 text-amber-300" />
          <p className="text-neutral-300">Redirecting to admin sign in...</p>
        </div>
      </div>
    );

  if (!profile.is_admin)
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6">
        <div className="max-w-sm text-center">
          <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h1 className="mb-2 text-xl text-white">Access Denied</h1>
          <p className="mb-6 text-sm text-neutral-400">
            This account does not have administrator permissions.
          </p>
          <Link
            to="/"
            className="inline-block rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
          >
            Back to Store
          </Link>
        </div>
      </div>
    );

  return <>{children}</>;
}
