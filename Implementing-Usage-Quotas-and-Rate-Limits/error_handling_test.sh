#!/bin/bash

echo "Testing error handling and recovery..."

# Function to test API behavior during rate limiting
test_error_handling() {
  echo "1. Testing rate limit exceeded scenario..."
  
  # Make requests until rate limited
  for i in {1..15}; do
    response=$(curl -s -w "HTTP_CODE:%{http_code}" \
      -X GET "http://localhost:8000/api/get" \
      --header "Host: api.example.com" \
      --header "apikey: basic-api-key-123")
    
    http_code=$(echo "$response" | grep -o "HTTP_CODE:[0-9]*" | cut -d: -f2)
    
    if [ "$http_code" = "429" ]; then
      echo "Rate limit reached at request $i"
      
      # Check error response body
      error_response=$(curl -s \
        -X GET "http://localhost:8000/api/get" \
        --header "Host: api.example.com" \
        --header "apikey: basic-api-key-123")
      
      echo "Error response: $error_response"
      break
    fi
  done
  
  echo "2. Testing recovery after rate limit window..."
  echo "Waiting 60 seconds for rate limit to reset..."
  
  # Wait for rate limit to reset (in production, this would be based on your window)
  sleep 60  # Shortened for lab purposes
  
  # Test if requests work again
  recovery_response=$(curl -s -w "HTTP_CODE:%{http_code}" \
    -X GET "http://localhost:8000/api/get" \
    --header "Host: api.example.com" \
    --header "apikey: basic-api-key-123")
  
  recovery_code=$(echo "$recovery_response" | grep -o "HTTP_CODE:[0-9]*" | cut -d: -f2)
  
  if [ "$recovery_code" = "200" ]; then
    echo "✓ Successfully recovered from rate limiting"
  else
    echo "✗ Failed to recover from rate limiting"
  fi
}

test_error_handling
