#!/bin/bash

echo "=== Kong API Gateway Monitoring Dashboard ==="
echo "Timestamp: $(date)"
echo

# Kong status
echo "1. Kong Gateway Status:"
kong_status=$(curl -s http://localhost:8001/status | jq -r '.database.reachable')
echo "   Database reachable: $kong_status"
echo

# Services status
echo "2. Configured Services:"
curl -s http://localhost:8001/services | jq -r '.data[] | "   - " + .name + " (" + .protocol + "://" + .host + ":" + (.port | tostring) + ")"'
echo

# Active plugins
echo "3. Active Plugins:"
curl -s http://localhost:8001/plugins | jq -r '.data[] | "   - " + .name + " (on " + .service.name + ")"'
echo

# Consumer information
echo "4. Registered Consumers:"
curl -s http://localhost:8001/consumers | jq -r '.data[] | "   - " + .username + " (ID: " + .custom_id + ")"'
echo

# Upstream health
echo "5. Upstream Health:"
curl -s http://localhost:8001/upstreams/backend-upstream/health | jq -r '.data[] | "   - " + .target + " (Health: " + .health + ", Weight: " + (.weight | tostring) + ")"' 2>/dev/null || echo "   No upstreams configured"
echo

echo "Monitoring completed at $(date)"
