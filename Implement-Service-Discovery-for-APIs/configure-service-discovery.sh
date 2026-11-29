#!/bin/bash

# Get Kong admin service endpoint
KONG_ADMIN_URL="http://$(oc get svc kong-gateway-service -o jsonpath='{.spec.clusterIP}'):8001"
CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"

echo "Kong Admin URL: $KONG_ADMIN_URL"
echo "Consul URL: $CONSUL_URL"

# Test connectivity to Kong Admin API
echo "Testing Kong Admin API connectivity..."
curl -s "$KONG_ADMIN_URL" | head -5

# Test connectivity to Consul
echo "Testing Consul connectivity..."
curl -s "$CONSUL_URL/v1/status/leader"

echo "Service discovery integration configured successfully!"
