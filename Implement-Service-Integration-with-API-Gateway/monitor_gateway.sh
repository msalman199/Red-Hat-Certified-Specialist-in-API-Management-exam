#!/bin/bash

echo "=== API Gateway Monitoring Dashboard ==="
echo

echo "Kong Status:"
curl -s http://localhost:8001/status | jq .
echo

echo "Active Services:"
curl -s http://localhost:8001/services | jq '.data[] | {name: .name, url: .host}'
echo

echo "Active Routes:"
curl -s http://localhost:8001/routes | jq '.data[] | {service: .service.name, paths: .paths, hosts: .hosts}'
echo

echo "Active Plugins:"
curl -s http://localhost:8001/plugins | jq '.data[] | {name: .name, service: .service.name}'
echo

echo "Upstream Health:"
curl -s http://localhost:8001/upstreams/user-service-upstream/health 2>/dev/null | jq . || echo "No upstream health data available"
echo

echo "=== End Dashboard ==="
