import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { Spinner } from '@/components/States';

export function AuthForm({
  title,
  subtitle,
  submitLabel,
  onSubmit,
  footer,
  error,
  children,
}: {
  title: string;
  subtitle: string;
  submitLabel: string;
  onSubmit: () => Promise<void>;
  footer: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-6 py-20">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gold-gradient">
          <ShoppingBag className="h-7 w-7 text-neutral-950" />
        </div>
        <h1 className="text-2xl text-white">{title}</h1>
        <p className="mt-2 text-sm text-neutral-400">{subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6"
      >
        {error && (
          <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}
        {children}
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full gold-gradient py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
        >
          {submitting && <Spinner className="h-4 w-4" />}
          {submitLabel}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-400">{footer}</p>
      <Link to="/shop" className="mt-4 text-center text-xs text-neutral-500 hover:text-amber-300">
        Continue shopping instead
      </Link>
    </div>
  );
}

export function Field({
  label,
  type = 'text',
  value,
  onChange,
  required = true,
  placeholder,
  autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">
        {label}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="input-dark w-full"
      />
    </label>
  );
}
