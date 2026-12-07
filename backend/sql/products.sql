USE mc_merch;

CREATE TABLE IF NOT EXISTS products (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sku VARCHAR(40) NOT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_key VARCHAR(60) NOT NULL,
  badge VARCHAR(40) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_sku (sku),
  KEY ix_products_active_category (is_active, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO products (sku, name, category, price, image_key, badge, is_featured) VALUES
('LIM-001', 'Creeper Luminescence Squishy', 'Plushies and Collectibles', 608.45, 'limited-1', 'Limited Edition', 1),
('LIM-002', 'Stunning Stainless Steel Minecraft Skeleton Necklace', 'Accessories', 608.45, 'limited-2', 'Limited Edition', 1),
('LIM-003', 'Minecraft Creeper Vape Pod', 'Electronics', 2506.50, 'limited-3', 'Limited Edition', 1),
('LIM-004', 'Iphone 18 Pro and Pro Max Case', 'Accessories', 768.25, 'limited-4', 'Limited Edition', 0),
('LIM-005', 'Fossil X Minecraft Limited-Edition Watches', 'Accessories', 5899.99, 'limited-5', 'Limited Edition', 0),
('BEST-001', 'Creeper Plush', 'Plushies and Collectibles', 2506.50, 'best-1', 'Best Seller', 1),
('BEST-002', 'Minecraft Health Bar Stickers Bundle', 'Stickers and Decals', 259.60, 'best-2', 'Best Seller', 0),
('BEST-003', 'Aesthetic Steve Mini Sipper', 'Drinkware', 530.25, 'best-3', 'Best Seller', 1),
('BEST-004', 'Minecraft Creeper Sneakers X Heelys', 'Footwear', 5425.99, 'best-4', 'Best Seller', 0),
('BEST-005', 'Creeper Analog Alarm Clock', 'Home Decor', 2678.56, 'best-5', 'Best Seller', 0),
('TSH-001', 'Minecraft Birch Land T-Shirt', 'Apparel', 2506.50, 'tshirt-1', NULL, 0),
('TSH-002', 'Minecraft Desert Biome T-Shirt', 'Apparel', 2506.50, 'tshirt-2', NULL, 0),
('TSH-003', 'Minecraft Snow Biome T-Shirt', 'Apparel', 2506.50, 'tshirt-3', NULL, 0),
('TSH-004', 'Minecraft Nether T-Shirt', 'Apparel', 2506.50, 'tshirt-4', NULL, 0),
('TSH-005', 'Minecraft End T-Shirt', 'Apparel', 2506.50, 'tshirt-5', NULL, 0),
('PLU-001', 'Minecraft Creeper Plushie', 'Plushies', 5000.00, 'plushie-1', NULL, 0),
('PLU-002', 'Minecraft Steve Plushie', 'Plushies', 5000.00, 'plushie-2', NULL, 0),
('PLU-003', 'Minecraft Bee Plushie', 'Plushies', 5000.00, 'plushie-3', NULL, 0),
('PLU-004', 'Minecraft Warden Plushie', 'Plushies', 5000.00, 'plushie-4', NULL, 0),
('PLU-005', 'Minecraft Axolotl Plushie', 'Plushies', 5000.00, 'plushie-5', NULL, 0),
('ACC-001', 'Minecraft Creeper Ring Set', 'Accessories', 5000.00, 'accessory-1', NULL, 0),
('ACC-002', 'Minecraft Creeper Necklace', 'Accessories', 5000.00, 'accessory-2', NULL, 0),
('ACC-003', 'Minecraft Creeper Earrings', 'Accessories', 5000.00, 'accessory-3', NULL, 0),
('ACC-004', 'Minecraft Character Charm Bracelet', 'Accessories', 5000.00, 'accessory-4', NULL, 0),
('ACC-005', 'Minecraft Creeper Piercing', 'Accessories', 5000.00, 'accessory-5', NULL, 0);
