#!/bin/bash

echo "=== Load Balancing Test ==="
echo "Making 10 requests to test round-robin distribution..."
echo

for i in {1..10}; do
    echo "Request $i:"
    response=$(curl -s -H "Host: lb.example.com" http://localhost:8000/balanced/headers)
    
    # Extract the origin IP to see which backend served the request
    origin=$(echo "$response" | jq -r '.origin' 2>/dev/null || echo "Unable to parse JSON")
    echo "  Origin: $origin"
    
    sleep 1
done

echo
echo "Load balancing test completed!"
