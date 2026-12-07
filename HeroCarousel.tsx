import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '@/lib/types';

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (banners.length <= 1) return;
    timer.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, 6000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [banners.length]);

  if (banners.length === 0) return null;
  const banner = banners[Math.min(index, banners.length - 1)];

  const go = (dir: number) => setIndex((i) => (i + dir + banners.length) % banners.length);

  return (
    <section className="relative h-[72vh] min-h-[460px] w-full overflow-hidden">
      <img
        key={banner.id}
        src={banner.image_url}
        alt={banner.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/70 to-neutral-950/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
        <div key={banner.id} className="animate-fade-up max-w-2xl">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">
            ShopNexa Collection
          </p>
          <h1 className="mb-5 text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">
            {banner.title}
          </h1>
          <p className="mb-8 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            {banner.subtitle}
          </p>
          <Link
            to={banner.cta_link || '/shop'}
            className="inline-block rounded-full gold-gradient px-8 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110"
          >
            {banner.cta_text || 'Shop Now'}
          </Link>
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Previous banner"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-neutral-950/40 p-2.5 text-white backdrop-blur transition hover:bg-neutral-950/70"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next banner"
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-neutral-950/40 p-2.5 text-white backdrop-blur transition hover:bg-neutral-950/70"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={() => setIndex(i)}
                aria-label={`Go to banner ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-8 bg-amber-300' : 'w-3 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
