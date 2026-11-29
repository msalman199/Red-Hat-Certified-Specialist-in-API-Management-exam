CREATE TABLE IF NOT EXISTS billing_rates (
    id SERIAL PRIMARY KEY,
    tier VARCHAR(50) UNIQUE NOT NULL,
    base_cost NUMERIC(10,2) NOT NULL,
    cost_per_request NUMERIC(10,4) NOT NULL,
    free_requests INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS customer_billing (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(100) NOT NULL,
    billing_tier VARCHAR(50) NOT NULL,
    requests_count INTEGER DEFAULT 0,
    total_cost NUMERIC(10,2) DEFAULT 0.00,
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO billing_rates (tier, base_cost, cost_per_request, free_requests)
VALUES
  ('basic', 10.00, 0.0100, 5),
  ('premium', 50.00, 0.0080, 15),
  ('enterprise', 200.00, 0.0050, 30)
ON CONFLICT (tier) DO NOTHING;
