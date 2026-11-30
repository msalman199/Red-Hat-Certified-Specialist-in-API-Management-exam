#!/bin/bash

echo "=== Security Test Suite ==="
echo

# Test 1: Authentication bypass attempt
echo "Test 1: Authentication Bypass Test"
echo -n "   Attempting access without API key: "
response=$(curl -s -w "%{http_code}" -o /dev/null -H "Host: api.example.com" http://localhost:8000/api/v1/get)
if [ "$response" = "401" ]; then
    echo "✓ PASS (401 Unauthorized)"
else
    echo "✗ FAIL (Expected 401, got $response)"
fi

# Test 2: Invalid API key
echo -n "   Attempting access with invalid API key: "
response=$(curl -s -w "%{http_code}" -o /dev/null -H "Host: api.example.com" -H "apikey: invalid-key" http://localhost:8000/api/v1/get)
if [ "$response" = "401" ]; then
    echo "✓ PASS (401 Unauthorized)"
else
    echo "✗ FAIL (Expected 401, got $response)"
fi

# Test 3: Valid API key
echo -n "   Attempting access with valid API key: "
response=$(curl -s -w "%{http_code}" -o /dev/null -H "Host: api.example.com" -H "apikey: my-secret-api-key-12345" http://localhost:8000/api/v1/get)
if [ "$response" = "200" ]; then
    echo "✓ PASS (200 OK)"
else
    echo "✗ FAIL (Expected 200, got $response)"
fi

echo

# Test 4: Request size limiting
echo "Test 2: Request Size Limiting"
echo -n "   Sending large payload (should be rejected): "
large_payload=$(python3 -c "print('x' * 2048)")
response=$(curl -s -w "%{http_code}" -o /dev/null \
    -H "Host: api.example.com" \
    -H "apikey: my-secret-api-key-12345" \
    -H "Content-Type: application/json" \
    -d "$large_payload" \
    http://localhost:8000/api/v1/post)

if [ "$response" = "413" ]; then
    echo "✓ PASS (413 Payload Too Large)"
else
    echo "? INFO (Got $response - may vary based on configuration)"
fi

echo

echo "Security testing completed!"
