import type { ReactNode } from 'react';

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-label="Loading">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export function LoadingBlock({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-neutral-400">
      <Spinner className="h-8 w-8 text-amber-300" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoadingBlock />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-6 py-16 text-center">
      {icon && <div className="text-neutral-600">{icon}</div>}
      <h3 className="font-heading text-lg text-neutral-200">{title}</h3>
      {message && <p className="max-w-sm text-sm text-neutral-500">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-900/50 bg-red-950/30 px-6 py-14 text-center">
      <h3 className="font-heading text-lg text-red-200">Something went wrong</h3>
      <p className="max-w-md text-sm text-red-300/80">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 rounded-lg border border-red-800 px-4 py-2 text-sm text-red-200 transition hover:bg-red-900/40"
        >
          Try again
        </button>
      )}
    </div>
  );
}
