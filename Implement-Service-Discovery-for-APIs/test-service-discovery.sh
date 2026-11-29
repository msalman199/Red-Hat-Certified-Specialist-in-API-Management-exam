#!/bin/bash

GATEWAY_URL=$(oc get route api-gateway-route -o jsonpath='{.spec.host}')
CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"

echo "=== Service Discovery Testing ==="
echo "Gateway URL: http://$GATEWAY_URL"
echo "Consul URL: $CONSUL_URL"
echo ""

# Test 1: Check service registration in Consul
echo "Test 1: Checking service registration in Consul"
echo "Registered services:"
curl -s "$CONSUL_URL/v1/agent/services" | python3 -c "
import sys, json
data = json.load(sys.stdin)
for service_id, service_info in data.items():
    print(f'- {service_info[\"Service\"]}: {service_info[\"Address\"]}:{service_info[\"Port\"]}')
"
echo ""

# Test 2: Check service health
echo "Test 2: Checking service health"
echo "User service health:"
curl -s "$CONSUL_URL/v1/health/service/user-service" | python3 -c "
import sys, json
data = json.load(sys.stdin)
for check in data:
    status = 'Healthy' if all(c['Status'] == 'passing' for c in check['Checks']) else 'Unhealthy'
    print(f'- {check[\"Service\"][\"ID\"]}: {status}')
"

echo "Product service health:"
curl -s "$CONSUL_URL/v1/health/service/product-service" | python3 -c "
import sys, json
data = json.load(sys.stdin)
for check in data:
    status = 'Healthy' if all(c['Status'] == 'passing' for c in check['Checks']) else 'Unhealthy'
    print(f'- {check[\"Service\"][\"ID\"]}: {status}')
"
echo ""

# Test 3: Test API routing through gateway
echo "Test 3: Testing API routing through gateway"
echo "Testing user service endpoint:"
response=$(curl -s -w "%{http_code}" "http://$GATEWAY_URL/users")
http_code="${response: -3}"
body="${response%???}"
echo "HTTP Status: $http_code"
if [[ $http_code == "200" ]]; then
    echo "✓ User service accessible through gateway"
else
    echo "✗ User service not accessible (Status: $http_code)"
fi

echo "Testing product service endpoint:"
response=$(curl -s -w "%{http_code}" "http://$GATEWAY_URL/products")
http_code="${response: -3}"
body="${response%???}"
echo "HTTP Status: $http_code"
if [[ $http_code == "200" ]]; then
    echo "✓ Product service accessible through gateway"
else
    echo "✗ Product service not accessible (Status: $http_code)"
fi
echo ""

# Test 4: Test load balancing
echo "Test 4: Testing load balancing"
echo "Making multiple requests to user service:"
for i in {1..5}; do
    response=$(curl -s "http://$GATEWAY_URL/users" | grep -o "User Service")
    echo "Request $i: $response"
done
echo ""

echo "=== Service Discovery Test Complete ==="
