#!/bin/bash

echo "=== Rate Limiting Test ==="
echo "Testing rate limits (10 requests per minute)..."
echo

API_KEY="my-secret-api-key-12345"
HOST="api.example.com"
URL="http://localhost:8000/api/v1/get"

for i in {1..15}; do
    echo -n "Request $i: "
    
    response=$(curl -s -w "%{http_code}" -o /dev/null \
        -H "Host: $HOST" \
        -H "apikey: $API_KEY" \
        "$URL")
    
    if [ "$response" = "200" ]; then
        echo "✓ Success (200)"
    elif [ "$response" = "429" ]; then
        echo "✗ Rate Limited (429)"
    else
        echo "? Unexpected ($response)"
    fi
    
    sleep 2
done

echo
echo "Rate limiting test completed!"
echo "Note: Requests beyond the limit should return 429 (Too Many Requests)"
