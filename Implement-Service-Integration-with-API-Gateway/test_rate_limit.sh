#!/bin/bash
echo "Testing rate limiting on user service..."
for i in {1..15}; do
  echo "Request $i:"
  curl -s -H "Host: api.example.com" http://localhost:8000/users/ | head -1
  sleep 1
done
