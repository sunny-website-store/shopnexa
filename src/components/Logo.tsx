import { Link } from 'react-router-dom';
import { Gem } from 'lucide-react';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const text = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  }[size];

  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-full gold-gradient">
        <Gem className="h-5 w-5 text-neutral-950" strokeWidth={2.2} />
      </span>
      <span className={`font-heading ${text} tracking-wide`}>
        <span className="text-white">Shop</span>
        <span className="gold-text-gradient">Nexa</span>
      </span>
    </Link>
  );
}
