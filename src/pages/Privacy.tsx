const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'We collect the information you provide when you create an account or place an order: your name, email address, phone number, and shipping address. We also collect order history and wishlist activity associated with your account.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'We use your information to process orders, arrange delivery, provide customer support, and improve our store. We may use your email to send order updates and, if you opt in, occasional news about products and offers.',
  },
  {
    title: '3. Data Sharing',
    body: 'We do not sell or rent your personal information. We share data only with the providers needed to run our store, such as payment and delivery services, and only to the extent necessary to fulfill your order.',
  },
  {
    title: '4. Data Security',
    body: 'Your account is protected with a password, and all traffic to and from our store is encrypted. We apply industry-standard practices to keep your data safe, but no method of transmission over the internet is completely secure.',
  },
  {
    title: '5. Your Rights',
    body: 'You may access, correct, or delete the personal information associated with your account at any time from your account page, or by contacting us. You can also object to marketing communications whenever you like.',
  },
  {
    title: '6. Cookies',
    body: 'We use a small number of essential cookies and local storage to keep you signed in and remember your cart. We do not use advertising trackers.',
  },
  {
    title: '7. Changes to This Policy',
    body: 'We may update this policy from time to time. Any changes will be posted on this page, and the continued use of our store means you accept the updated policy.',
  },
  {
    title: '8. Contact',
    body: 'For any privacy questions or requests, contact us using the details on our Contact page.',
  },
];

export function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Legal</p>
      <h1 className="mb-3 text-4xl text-white">Privacy Policy</h1>
      <p className="mb-10 text-sm text-neutral-500">Last updated: December 2026</p>

      <div className="space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="mb-2 font-heading text-lg text-neutral-100">{s.title}</h2>
            <p className="text-sm leading-relaxed text-neutral-400">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
