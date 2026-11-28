#!/bin/bash
# User Creation Script for API Management
# Usage: ./create_user.sh <username> <email> <first_name> <last_name> <organization>

set -e
source ../configs/env_config.sh

usage() {
    echo "Usage: $0 <username> <email> <first_name> <last_name> <organization>"
    echo "Example: $0 jdoe john.doe@company.com John Doe TechCorp"
    exit 1
}

if [ $# -ne 5 ]; then
    usage
fi

USERNAME="$1"
EMAIL="$2"
FIRST_NAME="$3"
LAST_NAME="$4"
ORGANIZATION="$5"

TEMP_PASSWORD=$(openssl rand -base64 12)
LOG_FILE="../logs/user_creation_$(date +%Y%m%d).log"

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

log_message "Starting user creation process for: $USERNAME"

create_api_user() {
    log_message "Creating API management user profile..."

    EXISTING=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM users WHERE username='$USERNAME';")
    if [ "$EXISTING" -ne 0 ]; then
        log_message "User $USERNAME already exists in database, skipping insert"
        return 0
    fi

    sqlite3 "$DB_FILE" "INSERT INTO users (username, email, first_name, last_name, organization, status) VALUES ('$USERNAME', '$EMAIL', '$FIRST_NAME', '$LAST_NAME', '$ORGANIZATION', 'active');"
    log_message "API user profile created successfully"
}

generate_api_credentials() {
    log_message "Generating API credentials..."

    API_KEY=$(openssl rand -hex 16)
    API_SECRET=$(openssl rand -hex 32)

    sqlite3 "$DB_FILE" "INSERT INTO api_credentials (username, api_key, api_secret, status) VALUES ('$USERNAME', '$API_KEY', '$API_SECRET', 'active');"

    USER_CRED_FILE="../configs/${USERNAME}_credentials.json"
    cat > "$USER_CRED_FILE" << JSON
{
    "username": "$USERNAME",
    "email": "$EMAIL",
    "organization": "$ORGANIZATION",
    "api_key": "$API_KEY",
    "api_secret": "$API_SECRET",
    "temporary_password": "$TEMP_PASSWORD",
    "created_at": "$(date -Iseconds)",
    "status": "active"
}
JSON

    chmod 600 "$USER_CRED_FILE"
    log_message "API credentials generated and stored in $USER_CRED_FILE"
}

main() {
    log_message "=== User Creation Process Started ==="

    if create_api_user; then
        log_message "API user profile creation: SUCCESS"
    else
        log_message "API user profile creation: FAILED"
        exit 1
    fi

    if generate_api_credentials; then
        log_message "API credentials generation: SUCCESS"
    else
        log_message "API credentials generation: FAILED"
        exit 1
    fi

    log_message "=== User Creation Process Completed Successfully ==="
    echo ""
    echo "User Account Created Successfully!"
    echo "Username: $USERNAME"
    echo "Email: $EMAIL"
    echo "Temporary Password: $TEMP_PASSWORD"
    echo "Credentials file: configs/${USERNAME}_credentials.json"
    echo ""
    echo "IMPORTANT: This temporary password is a simulated credential for lab purposes only."
}

main
