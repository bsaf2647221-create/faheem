-- Creamy Studio — Initial Seed Data
-- Note: No category-specific price overrides are invented; administrators can configure them.

insert into public.business_settings (
  id, business_name, tagline, email, phone, address, hours, currency,
  discount_percentage, discount_threshold, minimum_order_amount, delivery_charge,
  category_default_prices
) values (
  1,
  'Creamy Studio',
  'A Little Scoop of Happiness!',
  'hello@creamystudio.pk',
  '+92 300 0000000',
  'Block 7, Clifton, Karachi, Pakistan',
  'Daily: 12:00 PM – 11:30 PM',
  'PKR',
  10,
  5000,
  250,
  150,
  '{}'::jsonb
) on conflict (id) do nothing;

insert into public.categories (name, slug, description, sort_order, is_active) values
  ('Scoops', 'scoops', 'Freshly hand-scooped artisanal servings.', 1, true),
  ('Tubs', 'tubs', 'Family-sized take-home tubs packed cold.', 2, true),
  ('Cones', 'cones', 'Crisp toasted waffle cones dipped and scooped.', 3, true)
on conflict (slug) do nothing;

insert into public.products (name, slug, description, flavour_notes, base_price, category_id, image_url, accent_color, stock_quantity, is_featured, is_active) values
  (
    'Mango Masti',
    'mango-masti',
    'Sun-ripened Alphonso and Sindhri mangoes folded into silky slow-churned cream for a bright, tropical classic.',
    'Sweet mango, cream, light citrus zest',
    500,
    (select id from public.categories where slug = 'scoops' limit 1),
    '/images/mango-masti.jpg',
    '#FFD54F',
    120,
    true,
    true
  ),
  (
    'Choco Dhamaka',
    'choco-dhamaka',
    'Rich dark cocoa ice cream rippled with velvety chocolate ganache and delicate cocoa shavings.',
    'Dark cocoa, roasted fudge, silky ganache',
    500,
    (select id from public.categories where slug = 'cones' limit 1),
    '/images/choco-dhamaka.jpg',
    '#54352F',
    110,
    true,
    true
  ),
  (
    'Pista Nawab',
    'pista-nawab',
    'Roasted green pistachio cream inspired by traditional kulfi, finished with crushed pistachios and saffron strands.',
    'Toasted pistachio, green cardamom, saffron',
    600,
    (select id from public.categories where slug = 'tubs' limit 1),
    '/images/pista-nawab.jpg',
    '#75DCCB',
    90,
    true,
    true
  ),
  (
    'Strawberry Swirl',
    'strawberry-swirl',
    'Creamy pastel berry ice cream swirled with tangy house-simmered strawberry compote.',
    'Fresh strawberry, sweet cream, ruby swirl',
    650,
    (select id from public.categories where slug = 'scoops' limit 1),
    '/images/strawberry-swirl.jpg',
    '#F68F9C',
    95,
    true,
    true
  ),
  (
    'Rabri Rani',
    'rabri-rani',
    'Slow-reduced saffron cardamom milk rabri churned smooth with slivered almonds, pistachios, and delicate rose petals.',
    'Slow-simmered rabri, saffron, rose petals, almonds',
    700,
    (select id from public.categories where slug = 'tubs' limit 1),
    '/images/rabri-rani.jpg',
    '#FFD54F',
    80,
    true,
    true
  )
on conflict (slug) do nothing;
