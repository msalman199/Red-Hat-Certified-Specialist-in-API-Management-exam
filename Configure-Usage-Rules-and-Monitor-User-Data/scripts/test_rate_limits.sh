#!/bin/bash

echo "Testing Basic tier rate limit (limit: 10/minute)..."
limit_hit=false
for i in $(seq 1 15); do
  status=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "apikey: basic_api_key_12345" \
    -H "Host: api.example.com" \
    http://localhost:8000/api/)

  if [ "$status" = "429" ]; then
    echo "Basic tier rate limit correctly enforced at request $i (HTTP 429)"
    limit_hit=true
    break
  fi

  if [ $((i % 5)) -eq 0 ]; then
    echo "  Request $i: HTTP $status"
  fi
done

if [ "$limit_hit" = false ]; then
  echo "WARNING: Basic tier limit was not hit within 15 requests"
fi

echo ""
echo "Waiting 60 seconds for the rate-limit window to reset..."
sleep 60

echo "Confirming access is restored after window reset..."
status=$(curl -s -o /dev/null -w "%{http_code}" \
  -H "apikey: basic_api_key_12345" \
  -H "Host: api.example.com" \
  http://localhost:8000/api/)
echo "Post-reset request status: HTTP $status (expected 200)"
