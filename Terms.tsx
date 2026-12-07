const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing ShopNexa or placing an order through our store, you agree to these terms and conditions. If you do not agree, please do not use the store.',
  },
  {
    title: '2. Accounts',
    body: 'You are responsible for keeping your account password confidential and for all activity that happens under your account. You must provide accurate and complete information when creating an account and when placing orders.',
  },
  {
    title: '3. Products and Pricing',
    body: 'We work hard to display products, prices, and availability accurately, but errors can occur. If we discover an error after you place an order, we will contact you before processing it. Prices are shown in the currency displayed at checkout and may change without notice.',
  },
  {
    title: '4. Orders and Cancellation',
    body: 'Your order is an offer to purchase. We accept it when we begin processing it. You may cancel a pending order from your order page; once an order moves beyond pending, please contact us to request a change.',
  },
  {
    title: '5. Payment',
    body: 'Payment is due in full at the time of order, using the payment methods offered at checkout. For bank transfer, your order is prepared once the transfer is received. For cash on delivery, payment is collected when your order arrives.',
  },
  {
    title: '6. Shipping and Delivery',
    body: 'Delivery times shown at checkout are estimates. Risk of loss passes to you upon delivery to the address you provided. Please make sure your shipping details are correct, as we cannot reroute packages already in transit.',
  },
  {
    title: '7. Returns and Refunds',
    body: 'You may return unused items in their original packaging within 30 days of delivery. Refunds are issued to your original payment method once the return is received and inspected. Return shipping costs are the responsibility of the customer unless the item arrived damaged or incorrect.',
  },
  {
    title: '8. Intellectual Property',
    body: 'All content in this store — including text, imagery, logos, and design — belongs to ShopNexa or its suppliers and may not be used without written permission.',
  },
  {
    title: '9. Limitation of Liability',
    body: 'To the fullest extent permitted by law, ShopNexa is not liable for indirect or consequential damages arising from your use of the store. Our total liability for any claim is limited to the amount you paid for the order in question.',
  },
  {
    title: '10. Contact',
    body: 'Questions about these terms can be sent to us through our Contact page.',
  },
];

export function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Legal</p>
      <h1 className="mb-3 text-4xl text-white">Terms &amp; Conditions</h1>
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
