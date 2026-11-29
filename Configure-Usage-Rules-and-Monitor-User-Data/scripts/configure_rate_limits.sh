#!/bin/bash
set -e

# Basic tier: 10 requests/minute
curl -s -o /dev/null -w "basic rate-limit: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/basic_customer/plugins \
  --data "name=rate-limiting" \
  --data "config.minute=10" \
  --data "config.policy=local"

# Premium tier: 50 requests/minute
curl -s -o /dev/null -w "premium rate-limit: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/premium_customer/plugins \
  --data "name=rate-limiting" \
  --data "config.minute=50" \
  --data "config.policy=local"

# Enterprise tier: 200 requests/minute
curl -s -o /dev/null -w "enterprise rate-limit: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/enterprise_customer/plugins \
  --data "name=rate-limiting" \
  --data "config.minute=200" \
  --data "config.policy=local"

# API keys
curl -s -o /dev/null -w "basic key: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/basic_customer/key-auth \
  --data "key=basic_api_key_12345"

curl -s -o /dev/null -w "premium key: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/premium_customer/key-auth \
  --data "key=premium_api_key_67890"

curl -s -o /dev/null -w "enterprise key: %{http_code}\n" \
  -X POST http://localhost:8001/consumers/enterprise_customer/key-auth \
  --data "key=enterprise_api_key_abcde"

echo "Rate limits and API keys configured"
