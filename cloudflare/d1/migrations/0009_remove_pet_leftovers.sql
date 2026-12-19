-- LUXEDGE — REMOVE LEGACY PET CATALOG LEFTOVERS (D1)
--
-- Safe scope: ONLY the 11 legacy pet category slugs and the products/images/
-- variants that belong to those categories. Fashion categories and products
-- are never touched (their category_id is not in this slug list).
--
-- Rollback: restore the D1 database from a Time Travel bookmark / export taken
-- before this migration (wrangler d1 time-travel restore).

-- 1) Delete images and variants of pet-category products.
DELETE FROM product_images
WHERE product_id IN (
  SELECT p.id
  FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE c.slug IN (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

DELETE FROM product_variants
WHERE product_id IN (
  SELECT p.id
  FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE c.slug IN (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

-- 2) Delete products that belong to pet categories only.
DELETE FROM products
WHERE category_id IN (
  SELECT id FROM categories
  WHERE slug IN (
    'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
    'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
  )
);

-- 3) Delete the pet categories themselves (guarded: no products may reference them).
DELETE FROM categories
WHERE slug IN (
  'pet-toys', 'dog-supplies', 'cat-supplies', 'pet-beds', 'feeding-water',
  'grooming', 'pet-accessories', 'horse', 'cattle', 'bird-supplies', 'aquarium'
)
AND NOT EXISTS (
  SELECT 1 FROM products p WHERE p.category_id = categories.id
);

-- 4) Remove the species column (only served the removed pet species filter).
ALTER TABLE products DROP COLUMN intended_species;
