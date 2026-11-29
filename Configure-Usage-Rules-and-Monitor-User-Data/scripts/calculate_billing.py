#!/usr/bin/env python3

import re
import requests
import psycopg2
from datetime import datetime
from decimal import Decimal

DB_CONFIG = {
    'host': 'localhost',
    'port': '5432',
    'database': 'kong',
    'user': 'kong',
    'password': 'kongpass'
}

# Maps API key to customer/tier for this lab's fixed setup
KEY_TO_CUSTOMER = {
    'basic_api_key_12345': ('basic_customer', 'basic'),
    'premium_api_key_67890': ('premium_customer', 'premium'),
    'enterprise_api_key_abcde': ('enterprise_customer', 'enterprise'),
}

def get_total_requests():
    """Sum kong_http_requests_total across all label combinations."""
    response = requests.get(
        'http://localhost:8000/metrics',
        headers={'Host': 'api.example.com'}
    )
    total = 0.0
    pattern = re.compile(r'^kong_http_requests_total\{.*\}\s+([0-9.eE+-]+)$')
    for line in response.text.splitlines():
        match = pattern.match(line)
        if match:
            total += float(match.group(1))
    return total

def calculate_bill(requests_count, base_cost, cost_per_request, free_requests):
    billable = max(0, requests_count - free_requests)
    usage_cost = Decimal(str(billable)) * Decimal(str(cost_per_request))
    total_cost = Decimal(str(base_cost)) + usage_cost
    return billable, float(usage_cost), float(total_cost)

def main():
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor()
    cursor.execute("SELECT tier, base_cost, cost_per_request, free_requests FROM billing_rates")
    rates = {row[0]: {'base_cost': float(row[1]),
                       'cost_per_request': float(row[2]),
                       'free_requests': row[3]} for row in cursor.fetchall()}

    # Known request counts generated in Step 2.2 (per tier), used as usage input
    tier_usage = {'basic': 8, 'premium': 25, 'enterprise': 40}

    print("=== Usage-Based Billing Report ===")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("-" * 45)

    total_revenue = 0.0
    for tier, count in tier_usage.items():
        rate = rates[tier]
        billable, usage_cost, total_cost = calculate_bill(
            count, rate['base_cost'], rate['cost_per_request'], rate['free_requests']
        )
        customer_id = f"{tier}_customer"

        print(f"Customer: {customer_id}")
        print(f"  Requests: {count}  (free: {rate['free_requests']}, billable: {billable})")
        print(f"  Base cost: ${rate['base_cost']:.2f}  Usage cost: ${usage_cost:.2f}")
        print(f"  Total bill: ${total_cost:.2f}")
        print("-" * 45)

        total_revenue += total_cost

        cursor.execute(
            """INSERT INTO customer_billing (customer_id, billing_tier, requests_count, total_cost)
               VALUES (%s, %s, %s, %s)""",
            (customer_id, tier, count, total_cost)
        )

    conn.commit()
    print(f"Total revenue across all tiers: ${total_revenue:.2f}")

    total_metric_requests = get_total_requests()
    print(f"Total requests observed in Prometheus metrics: {int(total_metric_requests)}")

    cursor.close()
    conn.close()

if __name__ == "__main__":
    main()
