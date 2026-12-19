-- LUXEDGE — ADD MISSING MEN'S HOLIDAY LISTING (D1)
--
-- Adds one mens-clothing Christmas/Holiday listing so mens-clothing reaches 5
-- holiday listings. Existing products and prices are never modified or deleted.
-- Idempotent: fixed UUID + INSERT OR IGNORE. Price is in line with existing
-- mens holiday items ($44-$62).
--
-- Rollback: delete from products where id = 'c2026001-0000-4000-8000-000000000062';

insert or ignore into products (id, slug, title, description, status, currency, created_at, updated_at, category_id, short_description, image_url, tax_code, name, features, benefits, specifications, price, compare_at_price, cost_price, sku, inventory_qty, shipping_cost, seo_keywords, tags, featured, new_arrival, trending, best_rated, best_seller, promoted, sale_enabled, discount_type, discount_value, stock_status, free_shipping, delivery_min_days, delivery_max_days, us_inventory, supplier_source, supplier_product_ref, supplier_url, sort_order, commerce_readiness, source_type, inventory_source, risk_flags) values ('c2026001-0000-4000-8000-000000000062', 'holiday-burgundy-merino-wool-rollneck', 'Holiday Burgundy Merino Wool Rollneck', 'Burgundy merino wool rollneck with a ribbed collar for warm holiday gatherings. Designed in a festive color palette and shipped within the USA.', 'active', 'USD', '2026-12-19 19:00:00', '2026-12-19 19:00:00', (select id from categories where slug = 'mens-clothing' limit 1), 'Burgundy merino wool rollneck with a ribbed collar for warm holiday gatherings.', '/images/fashion/men-clothing.jpg', 'txcd_99999999', 'Holiday Burgundy Merino Wool Rollneck', '[]', '[]', '[]', 58, 78, 27, 'LX-XMAS-2026-62', 25, 0, 'holiday burgundy merino wool rollneck, holiday gift, luxedge', '["holiday","christmas","men","sweater","merino","burgundy"]', 1, 1, 0, 0, 0, 0, 1, NULL, NULL, 'in_stock', 0, 4, 9, 1, 'Luxedge Curated Holiday 2026', NULL, NULL, 62, 'COMMERCE_READY', 'OTHER_VERIFIED', NULL, '[]');
