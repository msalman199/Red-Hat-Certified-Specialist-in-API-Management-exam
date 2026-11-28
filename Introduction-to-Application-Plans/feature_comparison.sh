#!/bin/bash

echo "=== FEATURE COMPARISON MATRIX ==="
echo ""
printf "%-25s %-15s %-15s %-15s\n" "FEATURE" "BASIC" "PREMIUM" "ENTERPRISE"
echo "=================================================================="
printf "%-25s %-15s %-15s %-15s\n" "Basic Search" "100/day" "1,000/day" "10,000/day"
printf "%-25s %-15s %-15s %-15s\n" "Advanced Analytics" "❌ Not Available" "50/day" "1,000/day"
printf "%-25s %-15s %-15s %-15s\n" "Data Export" "❌ Not Available" "5/day" "100/day"
printf "%-25s %-15s %-15s %-15s\n" "Real-time Notifications" "❌ Not Available" "❌ Not Available" "1,000/day"
echo ""
echo "✅ = Available    ❌ = Not Available"
