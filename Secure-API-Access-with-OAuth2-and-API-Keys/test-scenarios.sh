#!/bin/bash

echo "=== Secure API Testing Scenarios ==="
echo

# Test 1: OAuth2 Client Credentials Flow
echo "Test 1: OAuth2 Client Credentials Flow"
echo "Getting access token..."
TOKEN_RESPONSE=$(curl -s -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=demo-client&client_secret=demo-secret")

ACCESS_TOKEN=$(echo $TOKEN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$ACCESS_TOKEN" ]; then
  echo "✓ Access token obtained: ${ACCESS_TOKEN:0:20}..."
  
  echo "Testing protected resource..."
  curl -s -X GET "http://localhost:3000/api/protected" \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
  echo "✓ OAuth2 test completed"
else
  echo "✗ Failed to obtain access token"
fi

echo
echo "----------------------------------------"
echo

# Test 2: API Key Access Levels
echo "Test 2: API Key Access Levels"

echo "Testing Basic Key (read-only)..."
curl -s -X GET http://localhost:3002/api/data \
  -H "X-API-Key: basic-key-123" | jq '.message, .accessLevel'

echo "Attempting write with Basic Key (should fail)..."
curl -s -X POST http://localhost:3002/api/data \
  -H "X-API-Key: basic-key-123" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test", "value": 100}' | jq '.error'

echo "Testing Premium Key (read/write)..."
curl -s -X POST http://localhost:3002/api/data \
  -H "X-API-Key: premium-key-456" \
  -H "Content-Type: application/json" \
  -d '{"name": "Premium Item", "value": 999}' | jq '.message, .data.createdBy'

echo "Testing Admin Key..."
curl -s -X GET http://localhost:3002/api/admin/keys \
  -H "X-API-Key: admin-key-789" | jq '.keys | length'

echo "✓ API Key access level tests completed"

echo
echo "----------------------------------------"
echo

# Test 3: Rate Limiting
echo "Test 3: Rate Limiting Test"
echo "Making multiple requests with basic key..."

for i in {1..3}; do
  RESPONSE=$(curl -s -X GET http://localhost:3002/api/key-info \
    -H "X-API-Key: basic-key-123")
  REMAINING=$(echo $RESPONSE | jq '.keyInfo.remainingRequests')
  echo "Request $i - Remaining: $REMAINING"
done

echo "✓ Rate limiting test completed"

echo
echo "=== All tests completed ==="
