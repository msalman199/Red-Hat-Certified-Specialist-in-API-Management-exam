#!/bin/bash

echo "Testing burst controls..."
echo "Sending rapid requests to simulate traffic spike"

# Function to make rapid requests
burst_test() {
  local api_key=$1
  local user_type=$2
  local num_requests=$3
  
  echo "Testing $user_type with $num_requests rapid requests..."
  
  for i in $(seq 1 $num_requests); do
    response=$(curl -s -w "HTTP_CODE:%{http_code}" \
      -X GET "http://localhost:8000/api/get" \
      --header "Host: api.example.com" \
      --header "apikey: $api_key")
    
    http_code=$(echo "$response" | grep -o "HTTP_CODE:[0-9]*" | cut -d: -f2)
    
    if [ "$http_code" = "429" ]; then
      echo "Request $i: RATE LIMITED (429)"
      break
    else
      echo "Request $i: SUCCESS ($http_code)"
    fi
  done
  echo "---"
}

# Test basic user burst
burst_test "basic-api-key-123" "Basic User" 10

sleep 5

# Test premium user burst
burst_test "premium-api-key-456" "Premium User" 15

