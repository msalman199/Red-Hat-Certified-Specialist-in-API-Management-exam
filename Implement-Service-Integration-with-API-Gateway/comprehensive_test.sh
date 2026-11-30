#!/bin/bash

echo "=== Comprehensive API Gateway Test ==="
echo

echo "1. Testing basic routing..."
echo "User Service:"
curl -s -H "Host: api.example.com" http://localhost:8000/users/ | jq .
echo

echo "Order Service (with auth):"
curl -s -H "Host: api.example.com" -H "apikey: my-secret-api-key" http://localhost:8000/orders/ | jq .
echo

echo "Product Service (with transformations):"
curl -s -H "Host: api.example.com" http://localhost:8000/products/ | jq .
echo

echo "2. Testing version routing..."
echo "V1 User Service:"
curl -s -H "Host: api.example.com" http://localhost:8000/users/ | jq .version
echo "V2 User Service:"
curl -s -H "Host: api.example.com" -H "version: v2" http://localhost:8000/users/ | jq .version
echo

echo "3. Testing rate limiting..."
echo "Making 3 rapid requests to user service:"
for i in {1..3}; do
  response=$(curl -s -w "%{http_code}" -H "Host: api.example.com" http://localhost:8000/users/)
  echo "Request $i: HTTP Status ${response: -3}"
done
echo

echo "4. Testing authentication..."
echo "Without API key (should fail):"
curl -s -w "%{http_code}" -H "Host: api.example.com" http://localhost:8000/orders/ | tail -c 3
echo
echo "With API key (should succeed):"
curl -s -w "%{http_code}" -H "Host: api.example.com" -H "apikey: my-secret-api-key" http://localhost:8000/orders/ | tail -c 3
echo

echo "=== Test Complete ==="
