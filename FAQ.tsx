import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Orders are prepared within 1-2 business days and delivered in 3-7 business days. You will receive tracking details once your order ships.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept cash on delivery and bank transfer. Available options are shown at checkout and may vary by region.',
  },
  {
    q: 'Can I return an item?',
    a: 'Yes. You can return any item within 30 days of delivery, provided it is unused and in its original packaging. Contact us to start a return.',
  },
  {
    q: 'Do you offer free shipping?',
    a: 'Shipping is free on orders above the free-shipping threshold shown at checkout. For smaller orders, a flat shipping fee applies.',
  },
  {
    q: 'How do I use a coupon code?',
    a: 'Enter your coupon code in the coupon field on the checkout page and press apply. The discount is applied to your order total instantly.',
  },
  {
    q: 'How can I track my order?',
    a: 'Sign in and open My Orders to see the current status of every order, from pending through delivered.',
  },
  {
    q: 'Is my personal information secure?',
    a: 'Yes. Your account and order details are protected, and we never share your personal information with third parties.',
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Help Center</p>
      <h1 className="mb-10 text-4xl text-white">Frequently Asked Questions</h1>

      <div className="space-y-3">
        {FAQS.map(({ q, a }, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={open === i}
            >
              <span className="font-medium text-neutral-100">{q}</span>
              <ChevronDown
                className={`h-4 w-4 flex-shrink-0 text-amber-300 transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-neutral-400">{a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
