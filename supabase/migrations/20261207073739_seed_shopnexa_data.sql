/*
# ShopNexa seed data

1. What this does
- Inserts the single settings row (store contact, social links, payment + shipping defaults).
- Inserts 5 categories: Watches, Bags, Eyewear, Fragrance, Jewelry.
- Inserts 12 sample products across those categories (2-3 images each, varied stock/price,
  some featured, one inactive-out-of-stock example is NOT included - all active).
- Inserts 3 homepage hero banners.
- Inserts 2 demo coupons: WELCOME10 (10% off) and GOLD50 ($50 off orders over $300).

2. Security
- No policy changes. Rows are inserted as data; RLS from the core schema governs access.
- Rows use stable lookups (slug / code / id=1) so re-running is idempotent.
*/

INSERT INTO public.settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (name, slug, description, image_url) VALUES
  ('Watches', 'watches', 'Precision timepieces for every occasion', 'https://images.pexels.com/photos/8968349/pexels-photo-8968349.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Bags', 'bags', 'Crafted leather goods and carryalls', 'https://images.pexels.com/photos/27174573/pexels-photo-27174573.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Eyewear', 'eyewear', 'Sunglasses and optical frames', 'https://images.pexels.com/photos/9011189/pexels-photo-9011189.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Fragrance', 'fragrance', 'Signature scents for her and him', 'https://images.pexels.com/photos/37127787/pexels-photo-37127787.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Jewelry', 'jewelry', 'Fine jewelry in gold and platinum tones', 'https://images.pexels.com/photos/4155254/pexels-photo-4155254.jpeg?auto=compress&cs=tinysrgb&h=650&w=940')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (name, slug, description, price, compare_at_price, category_id, images, stock, sku, is_featured, rating)
SELECT v.name, v.slug, v.description, v.price, v.compare_at_price, c.id, v.images::text[], v.stock, v.sku, v.is_featured, v.rating
FROM (VALUES
  ('Noir Chronograph Automatic', 'noir-chronograph-automatic',
   'A masterclass in restraint. The Noir Chronograph pairs a brushed black-steel case with a hand-finished dial, visible automatic movement and sapphire crystal. Water resistant to 100m.',
   489.00, 620.00, 'watches',
   ARRAY['https://images.pexels.com/photos/22032446/pexels-photo-22032446.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/8839887/pexels-photo-8839887.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   14, 'SNX-WCH-001', true, 4.9),
  ('Heritage Leather Strap Watch', 'heritage-leather-strap-watch',
   'A vintage-inspired timepiece with a warm brown leather strap, domed crystal and a slim 40mm case that sits perfectly under a cuff.',
   259.00, NULL, 'watches',
   ARRAY['https://images.pexels.com/photos/28157826/pexels-photo-28157826.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/7664536/pexels-photo-7664536.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   22, 'SNX-WCH-002', true, 4.7),
  ('Midnight Knit Chrono', 'midnight-knit-chrono',
   'A matte-black dial tucked against soft knit textures. Understated, modern and made to be worn daily.',
   199.00, 249.00, 'watches',
   ARRAY['https://images.pexels.com/photos/8401620/pexels-photo-8401620.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   8, 'SNX-WCH-003', false, 4.6),
  ('Milanese Gold Accent Watch', 'milanese-gold-accent-watch',
   'A refined gold-accented dress watch on a woven Milanese bracelet. Elegant on the wrist, unforgettable in the light.',
   545.00, NULL, 'watches',
   ARRAY['https://images.pexels.com/photos/15261585/pexels-photo-15261585.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/15266871/pexels-photo-15266871.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   6, 'SNX-WCH-004', true, 4.8),
  ('Studio Over-Ear Headphones', 'studio-over-ear-headphones',
   'Reference-grade sound in a sculpted black frame. Memory-foam cushions, 40-hour battery and a fold-flat travel design.',
   179.00, 229.00, 'eyewear',
   ARRAY['https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/8597722/pexels-photo-8597722.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   31, 'SNX-AUD-001', true, 4.8),
  ('Ivory Wireless Headphones', 'ivory-wireless-headphones',
   'A minimalist ivory finish with balanced tuning and all-day comfort. Includes a protective hard case.',
   149.00, NULL, 'eyewear',
   ARRAY['https://images.pexels.com/photos/3394666/pexels-photo-3394666.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/3394656/pexels-photo-3394656.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   17, 'SNX-AUD-002', false, 4.5),
  ('Aurora Wireless Headphones', 'aurora-wireless-headphones',
   'Deep bass, feather-light clamping force and a shadow-black shell. Tuned for long listening sessions.',
   219.00, 269.00, 'eyewear',
   ARRAY['https://images.pexels.com/photos/14935011/pexels-photo-14935011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/577768/pexels-photo-577768.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   12, 'SNX-AUD-003', true, 4.7),
  ('Croc-Embossed Leather Tote', 'croc-embossed-leather-tote',
   'Full-grain leather with a croc emboss, structured silhouette and interior card slots. Fits a 14-inch laptop.',
   349.00, 420.00, 'bags',
   ARRAY['https://images.pexels.com/photos/27046143/pexels-photo-27046143.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/30975839/pexels-photo-30975839.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   9, 'SNX-BAG-001', true, 4.9),
  ('Saddle Brown Day Bag', 'saddle-brown-day-bag',
   'Softly structured, vegetable-tanned and finished with brass hardware. Ages beautifully with wear.',
   289.00, NULL, 'bags',
   ARRAY['https://images.pexels.com/photos/27174573/pexels-photo-27174573.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   15, 'SNX-BAG-002', false, 4.6),
  ('Nocturne Eau de Parfum', 'nocturne-eau-de-parfum',
   'Amber, oud and a whisper of vanilla. A 50ml signature scent in a faceted glass flacon with gold detailing.',
   129.00, 159.00, 'fragrance',
   ARRAY['https://images.pexels.com/photos/36389336/pexels-photo-36389336.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/21008941/pexels-photo-21008941.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   40, 'SNX-FRG-001', true, 4.8),
  ('Gold Layered Necklace Set', 'gold-layered-necklace-set',
   'Three 18k gold-plated chains in graduated lengths. Layered in one clasp-free set, designed not to tangle.',
   89.00, NULL, 'jewelry',
   ARRAY['https://images.pexels.com/photos/13924051/pexels-photo-13924051.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/4735885/pexels-photo-4735885.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   25, 'SNX-JWL-001', true, 4.7),
  ('Pendant Necklace on Silk', 'pendant-necklace-on-silk',
   'A single floating pendant on a fine gold chain. Minimal, personal, and gift-ready in a lined box.',
   69.00, 89.00, 'jewelry',
   ARRAY['https://images.pexels.com/photos/19564918/pexels-photo-19564918.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
   33, 'SNX-JWL-002', false, 4.5)
) AS v(name, slug, description, price, compare_at_price, slug_cat, images, stock, sku, is_featured, rating)
JOIN public.categories c ON c.slug = v.slug_cat
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.banners (title, subtitle, image_url, cta_text, cta_link, sort_order) VALUES
  ('The Art of Elegance', 'Timeless pieces in black, white and gold. Discover the new season collection crafted for those who value the exceptional.',
   'https://images.pexels.com/photos/8839887/pexels-photo-8839887.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Shop Watches', '/shop?category=watches', 1),
  ('Carry the Extraordinary', 'Hand-finished leather goods designed to age gracefully and travel everywhere.',
   'https://images.pexels.com/photos/27174573/pexels-photo-27174573.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Explore Bags', '/shop?category=bags', 2),
  ('Sound Meets Style', 'Reference-grade audio wrapped in sculptural design. Hear every detail.',
   'https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Shop Audio', '/shop', 3)
ON CONFLICT DO NOTHING;

INSERT INTO public.coupons (code, type, value, min_order, is_active) VALUES
  ('WELCOME10', 'percent', 10, 0, true),
  ('GOLD50', 'fixed', 50, 300, true)
ON CONFLICT (code) DO NOTHING;
