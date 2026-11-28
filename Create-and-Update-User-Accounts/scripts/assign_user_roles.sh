#!/bin/bash
# User Role Assignment Script
# Usage: ./assign_user_roles.sh <username> <role_name> [assigned_by]

set -e
source ../configs/env_config.sh

usage() {
    echo "Usage: $0 <username> <role_name> [assigned_by]"
    echo "Available roles: admin, developer, consumer, viewer"
    echo "Example: $0 alice_dev developer admin_user"
    exit 1
}

if [ $# -lt 2 ]; then
    usage
fi

USERNAME="$1"
ROLE_NAME="$2"
ASSIGNED_BY="${3:-system}"

LOG_FILE="../logs/role_assignment_$(date +%Y%m%d).log"

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

verify_user() {
    log_message "Verifying user exists: $USERNAME"
    USER_EXISTS=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM users WHERE username='$USERNAME';")
    if [ "$USER_EXISTS" -eq 0 ]; then
        log_message "ERROR: User $USERNAME does not exist in database"
        return 1
    fi
    log_message "User verification: SUCCESS"
}

verify_role() {
    log_message "Verifying role exists: $ROLE_NAME"
    ROLE_EXISTS=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM roles WHERE role_name='$ROLE_NAME';")
    if [ "$ROLE_EXISTS" -eq 0 ]; then
        log_message "ERROR: Role $ROLE_NAME does not exist"
        echo "Available roles:"
        sqlite3 -header -column "$DB_FILE" "SELECT role_name, description FROM roles ORDER BY role_name;"
        return 1
    fi
    log_message "Role verification: SUCCESS"
}

assign_role() {
    log_message "Assigning role $ROLE_NAME to user $USERNAME"
    ROLE_ID=$(sqlite3 "$DB_FILE" "SELECT id FROM roles WHERE role_name='$ROLE_NAME';")

    sqlite3 "$DB_FILE" "INSERT OR REPLACE INTO user_roles (username, role_id, assigned_by, assigned_at) VALUES ('$USERNAME', $ROLE_ID, '$ASSIGNED_BY', CURRENT_TIMESTAMP);"

    log_message "Role assignment: SUCCESS"

    CRED_FILE="../configs/${USERNAME}_credentials.json"
    if [ -f "$CRED_FILE" ]; then
        jq --arg role "$ROLE_NAME" --arg assigned_at "$(date -Iseconds)" \
           '. + {role: $role, role_assigned_at: $assigned_at}' \
           "$CRED_FILE" > "${CRED_FILE}.tmp" && mv "${CRED_FILE}.tmp" "$CRED_FILE"
    fi
}

show_user_permissions() {
    echo ""
    echo "=== USER PERMISSIONS SUMMARY ==="
    echo "Username: $USERNAME"
    echo "Assigned Roles:"

    sqlite3 -header -column "$DB_FILE" "
    SELECT r.role_name, ur.assigned_at, ur.assigned_by
    FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.username = '$USERNAME';
    "

    echo ""
    echo "Effective Permissions:"

    sqlite3 -header -column "$DB_FILE" "
    SELECT DISTINCT p.permission_name, p.resource_type, p.action
    FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    JOIN role_permissions rp ON r.id = rp.role_id
    JOIN permissions p ON rp.permission_id = p.id
    WHERE ur.username = '$USERNAME'
    ORDER BY p.resource_type, p.action;
    "
}

main() {
    log_message "=== Role Assignment Process Started ==="
    log_message "Assigning role '$ROLE_NAME' to user '$USERNAME'"

    if verify_user && verify_role; then
        assign_role
        log_message "=== Role Assignment Process Completed Successfully ==="
        show_user_permissions
    else
        log_message "=== Role Assignment Process Failed ==="
        exit 1
    fi
}

main
