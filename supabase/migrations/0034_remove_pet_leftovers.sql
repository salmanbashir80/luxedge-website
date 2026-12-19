-- LUXEDGE — REMOVE LEGACY PET CATALOG LEFTOVERS (Fashion-only storefront)
--
-- Safe scope: ONLY the 11 legacy pet category slugs and the products/images/
-- variants that belong to those categories. Fashion categories and products
-- are never touched (their category_id is not in this slug list).
--
-- Rollback: restore from the operator's Supabase backup/snapshot taken before
-- this migration. The legacy pet blog rows are NOT deleted here.

-- 1) Delete images and variants of pet-category products.
delete from public.product_images
where product_id in (
  select p.id
  from public.products p
  join public.categories c on c.id = p.category_id
  where c.slug in (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

delete from public.product_variants
where product_id in (
  select p.id
  from public.products p
  join public.categories c on c.id = p.category_id
  where c.slug in (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

-- 2) Delete products that belong to pet categories only.
delete from public.products
where category_id in (
  select id from public.categories
  where slug in (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

-- 3) Delete the pet categories themselves (guarded: no products may reference them).
delete from public.categories
where slug in (
  'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
  'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
)
and not exists (
  select 1 from public.products p where p.category_id = public.categories.id
);

-- 4) Remove the species column (only served the removed pet species filter).
alter table public.products drop column if exists intended_species;
