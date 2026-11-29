#!/bin/bash

GATEWAY_URL=$(oc get route api-gateway-route -o jsonpath='{.spec.host}')
CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"

echo "=== Testing Service Resilience ==="

# Test normal operation
echo "Testing normal operation..."
for i in {1..3}; do
    response=$(curl -s -w "%{http_code}" "http://$GATEWAY_URL/users")
    http_code="${response: -3}"
    echo "Request $i: HTTP $http_code"
done

# Simulate service failure by scaling down
echo "Simulating service failure (scaling to 0)..."
oc scale deployment user-service --replicas=0

# Wait a moment for the change to take effect
sleep 10

# Test during failure
echo "Testing during service failure..."
for i in {1..3}; do
    response=$(curl -s -w "%{http_code}" "http://$GATEWAY_URL/users")
    http_code="${response: -3}"
    echo "Request $i: HTTP $http_code"
done

# Recover service
echo "Recovering service (scaling back to 2)..."
oc scale deployment user-service --replicas=2

# Wait for recovery
oc wait --for=condition=ready pod -l app=user-service --timeout=300s

# Test after recovery
echo "Testing after service recovery..."
for i in {1..3}; do
    response=$(curl -s -w "%{http_code}" "http://$GATEWAY_URL/users")
    http_code="${response: -3}"
    echo "Request $i: HTTP $http_code"
done

echo "=== Resilience Test Complete ==="
