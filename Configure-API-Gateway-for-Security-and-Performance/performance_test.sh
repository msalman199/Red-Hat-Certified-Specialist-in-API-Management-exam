#!/bin/bash

echo "=== Performance Test Suite ==="
echo

# Test 1: Concurrent requests
echo "Test 1: Concurrent Request Handling"
echo "Sending 20 concurrent requests..."

start_time=$(date +%s)

for i in {1..20}; do
    (curl -s -H "Host: lb.example.com" http://localhost:8000/balanced/delay/1 > /dev/null) &
done

wait

end_time=$(date +%s)
duration=$((end_time - start_time))
echo "   Completed in $duration seconds"
echo

# Test 2: Throughput test
echo "Test 2: Throughput Test"
echo "Measuring requests per second..."

count=0
start_time=$(date +%s)
end_time=$((start_time + 10))

while [ $(date +%s) -lt $end_time ]; do
    curl -s -H "Host: lb.example.com" http://localhost:8000/balanced/get > /dev/null
    ((count++))
done

rps=$((count / 10))
echo "   Requests per second: $rps"
echo

echo "Performance testing completed!"
