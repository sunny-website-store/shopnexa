import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, User, Heart, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { AuthForm, Field } from './AuthForm';
import { Spinner } from '@/components/States';

export function Account() {
  const { profile, signOut, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <User className="mx-auto mb-4 h-10 w-10 text-neutral-600" />
        <h1 className="mb-3 text-2xl text-white">Sign in to view your account</h1>
        <Link
          to="/login"
          className="inline-block rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    const { error: err } = await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
    if (err) setError(err);
    else setMessage('Your details have been saved.');
    setSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const links = [
    { to: '/orders', icon: Package, label: 'My Orders', desc: 'Track and review your purchases' },
    { to: '/wishlist', icon: Heart, label: 'My Wishlist', desc: 'Items you have saved' },
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-2 text-3xl text-white">My Account</h1>
      <p className="mb-8 text-sm text-neutral-400">{profile.email}</p>

      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        {links.map(({ to, icon: Icon, label, desc }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 transition hover:border-amber-400/40"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-700 text-amber-300">
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-neutral-100">{label}</p>
              <p className="text-xs text-neutral-500">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-neutral-600 transition group-hover:text-amber-300" />
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
        <h2 className="mb-5 font-heading text-lg text-white">Personal Details</h2>
        {message && (
          <p className="mb-4 rounded-lg border border-green-900/50 bg-green-950/40 px-4 py-3 text-sm text-green-300">
            {message}
          </p>
        )}
        {error && (
          <p className="mb-4 rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" value={fullName} onChange={setFullName} placeholder="Jane Smith" />
          <Field label="Phone" value={phone} onChange={setPhone} placeholder="+1 555 000 0000" required={false} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full gold-gradient px-6 py-2.5 text-sm font-semibold text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Spinner className="h-4 w-4" />}
            Save Changes
          </button>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-6 py-2.5 text-sm text-neutral-300 transition hover:border-red-800 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
