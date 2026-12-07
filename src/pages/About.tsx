import { Sparkles, Truck, ShieldCheck, Headphones } from 'lucide-react';

const VALUES = [
  {
    icon: Sparkles,
    title: 'Curated Quality',
    desc: 'Every product in our boutique is hand-picked for craftsmanship and lasting appeal.',
  },
  {
    icon: Truck,
    title: 'Fast, Tracked Shipping',
    desc: 'Careful packaging and tracked delivery to your door, wherever you are.',
  },
  {
    icon: ShieldCheck,
    title: 'Shop with Confidence',
    desc: 'Secure checkout, easy 30-day returns, and buyer protection on every order.',
  },
  {
    icon: Headphones,
    title: 'Personal Support',
    desc: 'Real people, ready to help you with sizing, orders, and everything in between.',
  },
];

export function About() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Our Story</p>
      <h1 className="mb-6 text-4xl text-white">The ShopNexa Boutique</h1>

      <div className="space-y-5 leading-relaxed text-neutral-300">
        <p>
          ShopNexa began with a simple idea: shopping online should feel as considered and personal as walking into a
          beautifully arranged boutique. We bring together a small, carefully curated collection — chosen for quality,
          design, and the joy of everyday use.
        </p>
        <p>
          We work directly with makers and trusted suppliers, so every item is checked by hand before it reaches you.
          No endless catalogs, no compromise — just pieces we would proudly keep in our own homes.
        </p>
        <p>
          Today, ShopNexa serves customers around the world, and our promise stays the same: quality you can feel,
          service you can trust.
        </p>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2">
        {VALUES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 transition hover:border-amber-400/40"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-700 text-amber-300">
              <Icon className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h2 className="mb-2 font-heading text-base text-neutral-100">{title}</h2>
            <p className="text-sm text-neutral-400">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
