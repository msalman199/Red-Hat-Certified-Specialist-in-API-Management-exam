#!/bin/bash

echo "=== API Version Usage Monitoring ==="
echo

# Make some test requests to generate logs
curl -s http://localhost:8000/api/v1/products > /dev/null
curl -s http://localhost:8000/api/v2/products > /dev/null
curl -s http://localhost:8000/api/v1/products/1 > /dev/null
curl -s http://localhost:8000/api/v2/products/1 > /dev/null

# Wait for logs to be written
sleep 2

echo "v1 API Usage:"
if [ -f /tmp/kong-v1-access.log ]; then
    wc -l /tmp/kong-v1-access.log
    echo "Recent v1 requests:"
    tail -2 /tmp/kong-v1-access.log | jq '.request.uri'
else
    echo "No v1 usage logs found"
fi

echo
echo "v2 API Usage:"
if [ -f /tmp/kong-v2-access.log ]; then
    wc -l /tmp/kong-v2-access.log
    echo "Recent v2 requests:"
    tail -2 /tmp/kong-v2-access.log | jq '.request.uri'
else
    echo "No v2 usage logs found"
fi

echo
echo "=== Monitoring complete ==="
