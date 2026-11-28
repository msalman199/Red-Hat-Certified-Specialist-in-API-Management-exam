#!/bin/bash

echo "=== VERIFYING FEATURE GATING ==="
echo ""

# Get application plans and their limits
echo "Checking Basic Plan limits..."
curl -s "http://localhost:3000/admin/api/application_plans/1/usage_limits.xml?access_token=admin-token-123" | grep -E "(metric_id|value|period)"

echo ""
echo "Checking Premium Plan limits..."
curl -s "http://localhost:3000/admin/api/application_plans/2/usage_limits.xml?access_token=admin-token-123" | grep -E "(metric_id|value|period)"

echo ""
echo "Checking Enterprise Plan limits..."
curl -s "http://localhost:3000/admin/api/application_plans/3/usage_limits.xml?access_token=admin-token-123" | grep -E "(metric_id|value|period)"
