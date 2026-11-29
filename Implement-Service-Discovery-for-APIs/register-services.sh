#!/bin/bash

CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"
USER_SERVICE_IP=$(oc get svc user-service -o jsonpath='{.spec.clusterIP}')
PRODUCT_SERVICE_IP=$(oc get svc product-service -o jsonpath='{.spec.clusterIP}')

echo "Registering services with Consul..."
echo "Consul URL: $CONSUL_URL"
echo "User Service IP: $USER_SERVICE_IP"
echo "Product Service IP: $PRODUCT_SERVICE_IP"

# Register User Service
curl -X PUT "$CONSUL_URL/v1/agent/service/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"ID\": \"user-service-1\",
    \"Name\": \"user-service\",
    \"Tags\": [\"api\", \"users\", \"v1\"],
    \"Address\": \"$USER_SERVICE_IP\",
    \"Port\": 80,
    \"Check\": {
      \"HTTP\": \"http://$USER_SERVICE_IP:80\",
      \"Interval\": \"10s\"
    }
  }"

# Register Product Service
curl -X PUT "$CONSUL_URL/v1/agent/service/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"ID\": \"product-service-1\",
    \"Name\": \"product-service\",
    \"Tags\": [\"api\", \"products\", \"v1\"],
    \"Address\": \"$PRODUCT_SERVICE_IP\",
    \"Port\": 80,
    \"Check\": {
      \"HTTP\": \"http://$PRODUCT_SERVICE_IP:80\",
      \"Interval\": \"10s\"
    }
  }"

echo "Services registered successfully!"

# Verify registration
echo "Checking registered services..."
curl -s "$CONSUL_URL/v1/agent/services" | python3 -m json.tool
