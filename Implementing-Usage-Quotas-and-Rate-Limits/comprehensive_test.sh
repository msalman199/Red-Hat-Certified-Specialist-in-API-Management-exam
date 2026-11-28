#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to test rate limits
test_rate_limits() {
  local api_key=$1
  local user_type=$2
  local expected_limit=$3
  
  echo -e "${YELLOW}Testing $user_type (Expected limit: $expected_limit/min)${NC}"
  
  success_count=0
  rate_limited_count=0
  
  for i in $(seq 1 $((expected_limit + 5))); do
    response=$(curl -s -w "HTTP_CODE:%{http_code}\nX-RateLimit-Remaining:%{header_x-ratelimit-remaining-minute}" \
      -X GET "http://localhost:8000/api/get" \
      --header "Host: api.example.com" \
      --header "apikey: $api_key")
    
    http_code=$(echo "$response" | grep "HTTP_CODE" | cut -d: -f2)
    remaining=$(echo "$response" | grep "X-RateLimit-Remaining" | cut -d: -f2)
    
    if [ "$http_code" = "200" ]; then
      success_count=$((success_count + 1))
      echo -e "Request $i: ${GREEN}SUCCESS${NC} (Remaining: $remaining)"
    elif [ "$http_code" = "429" ]; then
      rate_limited_count=$((rate_limited_count + 1))
      echo -e "Request $i: ${RED}RATE LIMITED${NC}"
    fi
    
    sleep 0.5
  done
  
  echo -e "${YELLOW}Results for $user_type:${NC}"
  echo -e "Successful requests: ${GREEN}$success_count${NC}"
  echo -e "Rate limited requests: ${RED}$rate_limited_count${NC}"
  echo "---"
}

# Test different user types
test_rate_limits "basic-api-key-123" "Basic User" 5
sleep 10
test_rate_limits "premium-api-key-456" "Premium User" 50

