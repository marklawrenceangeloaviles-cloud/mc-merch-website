USE mc_merch;

CREATE TABLE IF NOT EXISTS customer_delivery_details (
  customer_id BIGINT UNSIGNED NOT NULL,
  phone VARCHAR(40) NOT NULL,
  delivery_address VARCHAR(500) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id),
  CONSTRAINT fk_customer_delivery_details_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
