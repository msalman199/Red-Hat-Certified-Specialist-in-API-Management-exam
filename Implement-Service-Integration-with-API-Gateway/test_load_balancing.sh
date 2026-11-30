#!/bin/bash
echo "Testing load balancing..."
for i in {1..10}; do
  echo "Request $i:"
  curl -s -H "Host: api.example.com" http://localhost:8000/users/ | grep -o '"version":"[^"]*"'
  sleep 1
done
