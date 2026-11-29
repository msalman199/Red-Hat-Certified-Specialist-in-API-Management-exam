#!/bin/bash

KONG_ADMIN_URL="http://$(oc get svc kong-gateway-service -o jsonpath='{.spec.clusterIP}'):8001"
CONSUL_URL="http://$(oc get svc consul-service -o jsonpath='{.spec.clusterIP}'):8500"

echo "Configuring Kong routes with service discovery..."

# Get service information from Consul
USER_SERVICE_INFO=$(curl -s "$CONSUL_URL/v1/health/service/user-service?passing=true")
PRODUCT_SERVICE_INFO=$(curl -s "$CONSUL_URL/v1/health/service/product-service?passing=true")

USER_SERVICE_IP=$(echo $USER_SERVICE_INFO | python3 -c "import sys, json; data=json.load(sys.stdin); print(data[0]['Service']['Address'])")
USER_SERVICE_PORT=$(echo $USER_SERVICE_INFO | python3 -c "import sys, json; data=json.load(sys.stdin); print(data[0]['Service']['Port'])")

PRODUCT_SERVICE_IP=$(echo $PRODUCT_SERVICE_INFO | python3 -c "import sys, json; data=json.load(sys.stdin); print(data[0]['Service']['Address'])")
PRODUCT_SERVICE_PORT=$(echo $PRODUCT_SERVICE_INFO | python3 -c "import sys, json; data=json.load(sys.stdin); print(data[0]['Service']['Port'])")

echo "User Service: $USER_SERVICE_IP:$USER_SERVICE_PORT"
echo "Product Service: $PRODUCT_SERVICE_IP:$PRODUCT_SERVICE_PORT"

# Create Kong service for User Service
curl -X POST "$KONG_ADMIN_URL/services" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"user-service\",
    \"url\": \"http://$USER_SERVICE_IP:$USER_SERVICE_PORT\"
  }"

# Create Kong route for User Service
curl -X POST "$KONG_ADMIN_URL/services/user-service/routes" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"user-route\",
    \"paths\": [\"/users\"],
    \"methods\": [\"GET\", \"POST\", \"PUT\", \"DELETE\"]
  }"

# Create Kong service for Product Service
curl -X POST "$KONG_ADMIN_URL/services" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"product-service\",
    \"url\": \"http://$PRODUCT_SERVICE_IP:$PRODUCT_SERVICE_PORT\"
  }"

# Create Kong route for Product Service
curl -X POST "$KONG_ADMIN_URL/services/product-service/routes" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"product-route\",
    \"paths\": [\"/products\"],
    \"methods\": [\"GET\", \"POST\", \"PUT\", \"DELETE\"]
  }"

echo "Kong routes configured successfully!"

# Verify configuration
echo "Checking Kong services..."
curl -s "$KONG_ADMIN_URL/services" | python3 -m json.tool

echo "Checking Kong routes..."
curl -s "$KONG_ADMIN_URL/routes" | python3 -m json.tool
