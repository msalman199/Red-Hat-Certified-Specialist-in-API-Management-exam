#!/bin/bash

LOG_FILE="/tmp/kong-access.log"

echo "=== Kong API Gateway Access Log Analysis ==="
echo "Log file: $LOG_FILE"
echo

if [ -f "$LOG_FILE" ]; then
    echo "Total requests: $(wc -l < $LOG_FILE)"
    echo "Recent requests (last 10):"
    tail -10 "$LOG_FILE" | jq -r '.request.uri + " - " + (.response.status | tostring) + " - " + .client_ip'
else
    echo "Log file not found. Make some API requests first."
fi
