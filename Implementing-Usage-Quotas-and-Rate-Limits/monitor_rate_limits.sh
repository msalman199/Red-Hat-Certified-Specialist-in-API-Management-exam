#!/bin/bash

echo "Monitoring rate limit data in Redis..."

while true; do
  echo "=== Rate Limiting Status $(date) ==="
  
  # Get rate limiting keys from Redis
  keys=$(docker exec redis redis-cli KEYS "*rate*" 2>/dev/null)
  
  if [ -n "$keys" ]; then
    echo "Active rate limiting keys:"
    echo "$keys"
    
    # Get values for each key
    for key in $keys; do
      if [ -n "$key" ]; then
        value=$(docker exec redis redis-cli GET "$key" 2>/dev/null)
        ttl=$(docker exec redis redis-cli TTL "$key" 2>/dev/null)
        echo "  $key: $value (TTL: ${ttl}s)"
      fi
    done
  else
    echo "No active rate limiting keys found"
  fi
  
  echo "---"
  sleep 5
done
