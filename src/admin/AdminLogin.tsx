import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Spinner } from '@/components/States';

export function AdminLogin() {
  const { signIn, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { error: err } = await signIn(email.trim(), password);
    if (err) {
      setError(err);
      setSubmitting(false);
      return;
    }
    await refreshProfile();
    navigate('/admin');
  };

  if (profile?.is_admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center">
        <ShieldCheck className="h-10 w-10 text-amber-300" />
        <p className="text-neutral-300">You are already signed in as an administrator.</p>
        <button
          onClick={() => navigate('/admin')}
          className="rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
        >
          Go to Admin Panel
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gold-gradient">
            <ShieldCheck className="h-7 w-7 text-neutral-950" />
          </div>
          <h1 className="text-xl text-white">Admin Sign In</h1>
          <p className="mt-1 text-sm text-neutral-500">Authorized personnel only</p>
        </div>

        {error && (
          <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">{error}</p>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-dark w-full"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-dark w-full"
            autoComplete="current-password"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full gold-gradient py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
        >
          {submitting && <Spinner className="h-4 w-4" />}
          Sign In
        </button>

        <Link to="/" className="block text-center text-xs text-neutral-500 hover:text-amber-300">
          Back to store
        </Link>
      </form>
    </div>
  );
}
