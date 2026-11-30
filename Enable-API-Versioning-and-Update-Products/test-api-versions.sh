#!/bin/bash

echo "=== API Versioning Test Suite ==="
echo

# Test 1: Path-based versioning
echo "Test 1: Path-based versioning"
echo "Testing v1:"
curl -s http://localhost:8000/api/v1/products | jq '.version'
echo "Testing v2:"
curl -s http://localhost:8000/api/v2/products | jq '.version'
echo

# Test 2: Header-based versioning
echo "Test 2: Header-based versioning"
echo "Testing v1 via header:"
curl -s -H "API-Version: 1.0" http://localhost:8000/api/products | jq '.version'
echo "Testing v2 via header:"
curl -s -H "API-Version: 2.0" http://localhost:8000/api/products | jq '.version'
echo

# Test 3: Default routing (backward compatibility)
echo "Test 3: Default routing (should use v1 for backward compatibility)"
curl -s http://localhost:8000/products | jq '.version'
echo

# Test 4: Individual product endpoints
echo "Test 4: Individual product endpoints"
echo "v1 product detail:"
curl -s http://localhost:8000/api/v1/products/1 | jq '.product | keys'
echo "v2 product detail:"
curl -s http://localhost:8000/api/v2/products/1 | jq '.product | keys'
echo

# Test 5: Response headers
echo "Test 5: Response headers (checking deprecation warnings)"
echo "v1 headers:"
curl -s -I http://localhost:8000/api/v1/products | grep -E "(X-API-Version|X-Deprecated)"
echo "v2 headers:"
curl -s -I http://localhost:8000/api/v2/products | grep -E "(X-API-Version|X-Deprecated)"
echo

# Test 6: Rate limiting (make multiple requests)
echo "Test 6: Rate limiting test"
echo "Making 5 requests to v1 (should show rate limit headers):"
for i in {1..5}; do
  curl -s -I http://localhost:8000/api/v1/products | grep -E "(X-RateLimit|HTTP/)"
done
echo

echo "=== All tests completed ==="
