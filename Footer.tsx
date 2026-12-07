import { Instagram, MessageCircle, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '@/lib/SettingsContext';

export function SocialIcons({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { settings } = useSettings();
  const cls = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const btn =
    'flex items-center justify-center rounded-full border border-neutral-700 text-neutral-300 transition hover:border-amber-400 hover:text-amber-300';

  const links: { href: string; icon: React.ReactNode; label: string }[] = [
    { href: settings.instagram_url, icon: <Instagram className={cls} />, label: 'Instagram' },
    { href: settings.facebook_url, icon: <Facebook className={cls} />, label: 'Facebook' },
    { href: settings.youtube_url, icon: <Youtube className={cls} />, label: 'YouTube' },
  ].filter((l) => l.href);

  return (
    <div className="flex items-center gap-3">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          className={`${btn} h-9 w-9`}
        >
          {l.icon}
        </a>
      ))}
    </div>
  );
}

export function WhatsAppButton() {
  const { settings } = useSettings();
  const number = settings.whatsapp_number.replace(/[^0-9]/g, '');
  if (!number) return null;
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-black/40 transition hover:scale-110"
    >
      <MessageCircle className="h-7 w-7 text-white" fill="white" />
    </a>
  );
}

export function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="mb-3 font-heading text-xl">
            <span className="text-white">Shop</span>
            <span className="gold-text-gradient">Nexa</span>
          </p>
          <p className="mb-4 text-sm leading-relaxed text-neutral-400">
            Curated luxury goods in black, white and gold. Timeless design, exceptional quality,
            delivered worldwide.
          </p>
          <SocialIcons />
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
            Shop
          </h4>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><a href="/shop" className="transition hover:text-amber-300">All Products</a></li>
            <li><a href="/shop?category=watches" className="transition hover:text-amber-300">Watches</a></li>
            <li><a href="/shop?category=bags" className="transition hover:text-amber-300">Bags</a></li>
            <li><a href="/shop?category=jewelry" className="transition hover:text-amber-300">Jewelry</a></li>
            <li><a href="/wishlist" className="transition hover:text-amber-300">Wishlist</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
            Company
          </h4>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><a href="/about" className="transition hover:text-amber-300">About Us</a></li>
            <li><a href="/contact" className="transition hover:text-amber-300">Contact</a></li>
            <li><a href="/faq" className="transition hover:text-amber-300">FAQ</a></li>
            <li><a href="/privacy" className="transition hover:text-amber-300">Privacy Policy</a></li>
            <li><a href="/terms" className="transition hover:text-amber-300">Terms of Service</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
            Contact
          </h4>
          <ul className="space-y-3 text-sm text-neutral-400">
            {settings.store_email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-300/70" />
                <a href={`mailto:${settings.store_email}`} className="transition hover:text-amber-300">
                  {settings.store_email}
                </a>
              </li>
            )}
            {settings.store_phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-amber-300/70" />
                <span>{settings.store_phone}</span>
              </li>
            )}
            {settings.store_address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300/70" />
                <span>{settings.store_address}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800/70 py-5 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
      </div>
      <WhatsAppButton />
    </footer>
  );
}
