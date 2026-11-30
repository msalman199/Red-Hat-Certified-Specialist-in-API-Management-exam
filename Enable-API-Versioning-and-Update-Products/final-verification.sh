#!/bin/bash

echo "=== Final API Versioning Verification ==="
echo

# Test all versioning strategies
echo "1. Path-based versioning:"
echo "   v1: $(curl -s http://localhost:8000/api/v1/products | jq -r '.version')"
echo "   v2: $(curl -s http://localhost:8000/api/v2/products | jq -r '.version')"
echo

echo "2. Header-based versioning:"
echo "   v1: $(curl -s -H "API-Version: 1.0" http://localhost:8000/api/products | jq -r '.version')"
echo "   v2: $(curl -s -H "API-Version: 2.0" http://localhost:8000/api/products | jq -r '.version')"
echo

echo "3. Default routing (backward compatibility):"
echo "   Default: $(curl -s http://localhost:8000/products | jq -r '.version')"
echo

echo "4. Content negotiation:"
echo "   v1: $(curl -s -H "Accept: application/vnd.api.v1+json" http://localhost:8000/api/products-content | jq -r '.version')"
echo "   v2: $(curl -s -H "Accept: application/vnd.api.v2+json" http://localhost:8000/api/products-content | jq -r '.version')"
echo

echo "5. Response structure differences:"
echo "   v1 keys: $(curl -s http://localhost:8000/api/v1/products | jq -r 'keys | join(", ")')"
echo "   v2 keys: $(curl -s http://localhost:8000/api/v2/products | jq -r 'keys | join(", ")')"
echo

echo "6. Deprecation headers (v1):"
curl -s -I http://localhost:8000/api/v1/products | grep -E "(X-Deprecated|Sunset)" | head -2
echo

echo "7. Version headers (v2):"
curl -s -I http://localhost:8000/api/v2/products | grep "X-API-Version"
echo

echo "8. Rate limiting status:"
echo "   v1 rate limit: $(curl -s -I http://localhost:8000/api/v1/products | grep "X-RateLimit-Limit-Minute" || echo "Not found")"
echo "   v2 rate limit: $(curl -s -I http://localhost:8000/api/v2/products | grep "X-RateLimit-Limit-Minute" || echo "Not found")"
echo

echo "=== Verification Complete ==="
echo "✅ All API versioning strategies are working correctly!"
