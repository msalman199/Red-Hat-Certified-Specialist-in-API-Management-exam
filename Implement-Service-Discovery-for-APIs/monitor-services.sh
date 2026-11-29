#!/bin/bash

CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"
KONG_ADMIN_URL="http://$(oc get svc kong-gateway-service -o jsonpath='{.spec.clusterIP}'):8001"

echo "=== Service Discovery Monitoring Dashboard ==="
echo "Timestamp: $(date)"
echo ""

# Consul cluster status
echo "1. Consul Cluster Status:"
curl -s "$CONSUL_URL/v1/status/leader" | python3 -c "
import sys, json
leader = json.load(sys.stdin)
print(f'Leader: {leader}')
"

# Service catalog
echo ""
echo "2. Service Catalog:"
curl -s "$CONSUL_URL/v1/catalog/services" | python3 -c "
import sys, json
services = json.load(sys.stdin)
for service, tags in services.items():
    print(f'- {service}: {tags}')
"

# Service health summary
echo ""
echo "3. Service Health Summary:"
for service in user-service product-service; do
    health_data=$(curl -s "$CONSUL_URL/v1/health/service/$service")
    healthy_count=$(echo $health_data | python3 -c "
import sys, json
data = json.load(sys.stdin)
healthy = sum(1 for check in data if all(c['Status'] == 'passing' for c in check['Checks']))
print(healthy)
")
    total_count=$(echo $health_data | python3 -c "
import sys, json
data = json.load(sys.stdin)
print(len(data))
")
    echo "- $service: $healthy_count/$total_count healthy"
done

# Kong gateway status
echo ""
echo "4. Kong Gateway Status:"
kong_status=$(curl -s "$KONG_ADMIN_URL/status" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    print(f'Database: {data.get(\"database\", {}).get(\"reachable\", \"N/A\")}')
    print(f'Server: Running')
except:
    print('Server: Not responding')
")
echo "$kong_status"

# Active routes
echo ""
echo "5. Active Routes:"
curl -s "$KONG_ADMIN_URL/routes" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    for route in data.get('data', []):
        print(f'- {route[\"name\"]}: {route[\"paths\"]}')
except:
    print('No routes configured or Kong not accessible')
"

echo ""
echo "=== Monitoring Complete ==="
