#!/bin/bash

echo "Generating usage data for each customer tier..."

for i in {1..8}; do
  curl -s -o /dev/null -H "apikey: basic_api_key_12345" \
    -H "Host: api.example.com" http://localhost:8000/api/
  sleep 0.2
done

for i in {1..25}; do
  curl -s -o /dev/null -H "apikey: premium_api_key_67890" \
    -H "Host: api.example.com" http://localhost:8000/api/
  sleep 0.1
done

for i in {1..40}; do
  curl -s -o /dev/null -H "apikey: enterprise_api_key_abcde" \
    -H "Host: api.example.com" http://localhost:8000/api/
  sleep 0.05
done

echo "Usage data generation completed"
