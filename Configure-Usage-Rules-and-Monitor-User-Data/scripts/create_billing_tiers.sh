#!/bin/bash
set -e

curl -s -o /dev/null -w "basic_customer: %{http_code}\n" -X POST http://localhost:8001/consumers/ \
  --data "username=basic_customer" \
  --data "custom_id=tier_basic"

curl -s -o /dev/null -w "premium_customer: %{http_code}\n" -X POST http://localhost:8001/consumers/ \
  --data "username=premium_customer" \
  --data "custom_id=tier_premium"

curl -s -o /dev/null -w "enterprise_customer: %{http_code}\n" -X POST http://localhost:8001/consumers/ \
  --data "username=enterprise_customer" \
  --data "custom_id=tier_enterprise"

echo "Customer tiers created"
