USE mc_merch;

ALTER TABLE products
  ADD COLUMN stock_quantity INT UNSIGNED NOT NULL DEFAULT 5 AFTER price;
