#!/bin/bash
# User Update Script for API Management
# Usage: ./update_user.sh <username> [options]

set -e
source ../configs/env_config.sh

usage() {
    cat << 'USAGE'
Usage: ./update_user.sh <username> [options]

Options:
    --email <email>           Update email address
    --organization <org>      Update organization
    --status <status>         Update status (active/inactive/suspended)
    --reset-api-key           Reset API key and secret
    --add-role <role>         Add role to user
    --remove-role <role>      Remove role from user

Examples:
    ./update_user.sh alice_dev --email newemail@example.com
    ./update_user.sh alice_dev --reset-api-key
    ./update_user.sh alice_dev --status inactive
    ./update_user.sh alice_dev --add-role admin
USAGE
    exit 1
}

if [ $# -lt 1 ]; then
    usage
fi

USERNAME="$1"
shift

LOG_FILE="../logs/user_update_$(date +%Y%m%d).log"

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

UPDATE_EMAIL=""
UPDATE_ORGANIZATION=""
UPDATE_STATUS=""
RESET_API_KEY=false
ADD_ROLE=""
REMOVE_ROLE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --email)
            UPDATE_EMAIL="$2"
            shift 2
            ;;
        --organization)
            UPDATE_ORGANIZATION="$2"
            shift 2
            ;;
        --status)
            UPDATE_STATUS="$2"
            shift 2
            ;;
        --reset-api-key)
            RESET_API_KEY=true
            shift
            ;;
        --add-role)
            ADD_ROLE="$2"
            shift 2
            ;;
        --remove-role)
            REMOVE_ROLE="$2"
            shift 2
            ;;
        *)
            echo "Unknown option: $1"
            usage
            ;;
    esac
done

verify_user() {
    log_message "Verifying user exists: $USERNAME"
    USER_EXISTS=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM users WHERE username='$USERNAME';")
    if [ "$USER_EXISTS" -eq 0 ]; then
        log_message "ERROR: User $USERNAME does not exist in database"
        return 1
    fi
    log_message "User verification: SUCCESS"
}

update_user_profile() {
    if [ -z "$UPDATE_EMAIL" ] && [ -z "$UPDATE_ORGANIZATION" ] && [ -z "$UPDATE_STATUS" ]; then
        return 0
    fi

    log_message "Updating user profile information..."

    if [ -n "$UPDATE_EMAIL" ]; then
        sqlite3 "$DB_FILE" "UPDATE users SET email='$UPDATE_EMAIL', updated_at=CURRENT_TIMESTAMP WHERE username='$USERNAME';"
    fi

    if [ -n "$UPDATE_ORGANIZATION" ]; then
        sqlite3 "$DB_FILE" "UPDATE users SET organization='$UPDATE_ORGANIZATION', updated_at=CURRENT_TIMESTAMP WHERE username='$USERNAME';"
    fi

    if [ -n "$UPDATE_STATUS" ]; then
        sqlite3 "$DB_FILE" "UPDATE users SET status='$UPDATE_STATUS', updated_at=CURRENT_TIMESTAMP WHERE username='$USERNAME';"
    fi

    log_message "User profile update: SUCCESS"
}

reset_api_credentials() {
    if [ "$RESET_API_KEY" = true ]; then
        log_message "Resetting API credentials for user: $USERNAME"

        NEW_API_KEY=$(openssl rand -hex 16)
        NEW_API_SECRET=$(openssl rand -hex 32)

        sqlite3 "$DB_FILE" "UPDATE api_credentials SET api_key='$NEW_API_KEY', api_secret='$NEW_API_SECRET', updated_at=CURRENT_TIMESTAMP WHERE username='$USERNAME';"

        CRED_FILE="../configs/${USERNAME}_credentials.json"
        if [ -f "$CRED_FILE" ]; then
            jq --arg key "$NEW_API_KEY" --arg secret "$NEW_API_SECRET" --arg reset_at "$(date -Iseconds)" \
               '. + {api_key: $key, api_secret: $secret, credentials_reset_at: $reset_at}' \
               "$CRED_FILE" > "${CRED_FILE}.tmp" && mv "${CRED_FILE}.tmp" "$CRED_FILE"
        fi

        log_message "API credentials reset: SUCCESS"
        echo "New API Key: $NEW_API_KEY"
        echo "New API Secret: $NEW_API_SECRET"
    fi
}

add_user_role() {
    if [ -n "$ADD_ROLE" ]; then
        log_message "Adding role $ADD_ROLE to user $USERNAME"

        ROLE_EXISTS=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM roles WHERE role_name='$ADD_ROLE';")
        if [ "$ROLE_EXISTS" -eq 0 ]; then
            log_message "ERROR: Role $ADD_ROLE does not exist"
            return 1
        fi

        ROLE_ID=$(sqlite3 "$DB_FILE" "SELECT id FROM roles WHERE role_name='$ADD_ROLE';")
        sqlite3 "$DB_FILE" "INSERT OR IGNORE INTO user_roles (username, role_id, assigned_by) VALUES ('$USERNAME', $ROLE_ID, 'update_script');"

        log_message "Role $ADD_ROLE added to $USERNAME: SUCCESS"
    fi
}

remove_user_role() {
    if [ -n "$REMOVE_ROLE" ]; then
        log_message "Removing role $REMOVE_ROLE from user $USERNAME"

        ROLE_EXISTS=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM roles WHERE role_name='$REMOVE_ROLE';")
        if [ "$ROLE_EXISTS" -eq 0 ]; then
            log_message "ERROR: Role $REMOVE_ROLE does not exist"
            return 1
        fi

        ROLE_ID=$(sqlite3 "$DB_FILE" "SELECT id FROM roles WHERE role_name='$REMOVE_ROLE';")
        sqlite3 "$DB_FILE" "DELETE FROM user_roles WHERE username='$USERNAME' AND role_id=$ROLE_ID;"

        log_message "Role $REMOVE_ROLE removed from $USERNAME: SUCCESS"
    fi
}

show_user_summary() {
    echo ""
    echo "=== UPDATED USER SUMMARY ==="
    sqlite3 -header -column "$DB_FILE" "SELECT username, email, organization, status, updated_at FROM users WHERE username='$USERNAME';"

    echo ""
    echo "Current Roles:"
    sqlite3 -header -column "$DB_FILE" "
    SELECT r.role_name, ur.assigned_at, ur.assigned_by
    FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.username = '$USERNAME';
    "
}

main() {
    log_message "=== User Update Process Started for $USERNAME ==="

    if ! verify_user; then
        log_message "=== User Update Process Failed: user not found ==="
        exit 1
    fi

    update_user_profile
    reset_api_credentials
    add_user_role
    remove_user_role

    log_message "=== User Update Process Completed Successfully ==="
    show_user_summary
}

main
