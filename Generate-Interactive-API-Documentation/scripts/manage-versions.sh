#!/bin/bash

# API Documentation Version Management Script
# Validates OpenAPI specs and manages an "active version" symlink.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
SPECS_DIR="$PROJECT_DIR/specs"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_header() {
    echo -e "${BLUE}==================================================${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}==================================================${NC}"
}

validate_all_specs() {
    print_header "Validating all OpenAPI specifications"
    local failed=0

    for spec_file in "$SPECS_DIR"/*.yaml; do
        [ -e "$spec_file" ] || continue
        local filename
        filename="$(basename "$spec_file")"
        echo -n "Validating $filename ... "
        if npx --yes @apidevtools/swagger-cli validate "$spec_file" > /tmp/validate_output.log 2>&1; then
            echo -e "${GREEN}VALID${NC}"
        else
            echo -e "${RED}INVALID${NC}"
            cat /tmp/validate_output.log
            failed=1
        fi
    done

    if [ "$failed" -eq 1 ]; then
        echo -e "${RED}One or more specifications failed validation.${NC}"
        exit 1
    else
        echo -e "${GREEN}All specifications are valid.${NC}"
    fi
}

list_versions() {
    print_header "Available API specification versions"
    for spec_file in "$SPECS_DIR"/*.yaml; do
        [ -e "$spec_file" ] || continue
        local filename version
        filename="$(basename "$spec_file")"
        version="$(grep -m1 '^\s*version:' "$spec_file" | awk '{print $2}')"
        echo "  - $filename (version: $version)"
    done
}

set_active_version() {
    local target_version="$1"
    local target_file="$SPECS_DIR/ecommerce-api.yaml"

    if [ "$target_version" == "v2" ]; then
        target_file="$SPECS_DIR/ecommerce-api-v2.yaml"
    elif [ "$target_version" != "v1" ]; then
        echo -e "${RED}Unknown version '$target_version'. Use 'v1' or 'v2'.${NC}"
        exit 1
    fi

    if [ ! -f "$target_file" ]; then
        echo -e "${RED}Spec file not found: $target_file${NC}"
        exit 1
    fi

    ln -sf "$target_file" "$SPECS_DIR/current.yaml"
    echo -e "${GREEN}Active version set to $target_version -> $(basename "$target_file")${NC}"
    echo -e "${YELLOW}Symlink created at: $SPECS_DIR/current.yaml${NC}"
}

show_usage() {
    echo "Usage: $0 {validate|list|set-active <v1|v2>}"
    echo ""
    echo "  validate            Validate all OpenAPI specs in the specs directory"
    echo "  list                List all available spec versions"
    echo "  set-active <v1|v2>  Create/update a 'current.yaml' symlink pointing at the chosen version"
}

case "${1:-}" in
    validate)
        validate_all_specs
        ;;
    list)
        list_versions
        ;;
    set-active)
        if [ -z "${2:-}" ]; then
            echo -e "${RED}Missing version argument.${NC}"
            show_usage
            exit 1
        fi
        set_active_version "$2"
        ;;
    *)
        show_usage
        exit 1
        ;;
esac
