#!/bin/bash
# Role Definition Script for API Management

set -e
source ../configs/env_config.sh

LOG_FILE="../logs/role_definition_$(date +%Y%m%d).log"

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

insert_default_roles() {
    log_message "Inserting default roles..."
    sqlite3 "$DB_FILE" << 'SQL'
INSERT OR IGNORE INTO roles (role_name, description) VALUES
('admin', 'Full administrative access to all API management functions'),
('developer', 'Access to create and manage APIs'),
('consumer', 'Access to consume APIs and manage own applications'),
('viewer', 'Read-only access to API documentation');
SQL
    log_message "Default roles inserted"
}

insert_default_permissions() {
    log_message "Inserting default permissions..."
    sqlite3 "$DB_FILE" << 'SQL'
INSERT OR IGNORE INTO permissions (permission_name, description, resource_type, action) VALUES
('api.create', 'Create new APIs', 'api', 'create'),
('api.read', 'View API information', 'api', 'read'),
('api.update', 'Modify existing APIs', 'api', 'update'),
('api.delete', 'Delete APIs', 'api', 'delete'),
('application.create', 'Create applications', 'application', 'create'),
('application.read', 'View applications', 'application', 'read'),
('application.update', 'Modify applications', 'application', 'update'),
('user.manage', 'Manage user accounts', 'user', 'manage');
SQL
    log_message "Default permissions inserted"
}

assign_role_permissions() {
    log_message "Assigning permissions to roles..."

    sqlite3 "$DB_FILE" << 'SQL'
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.role_name = 'admin';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.role_name = 'developer'
AND p.permission_name IN ('api.create', 'api.read', 'api.update', 'application.create', 'application.read', 'application.update');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.role_name = 'consumer'
AND p.permission_name IN ('api.read', 'application.create', 'application.read', 'application.update');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.role_name = 'viewer'
AND p.permission_name IN ('api.read');
SQL

    log_message "Role permissions assigned successfully"
}

main() {
    log_message "=== Role Definition Process Started ==="
    insert_default_roles
    insert_default_permissions
    assign_role_permissions
    log_message "=== Role Definition Process Completed ==="

    echo ""
    echo "=== ROLES AND PERMISSIONS SUMMARY ==="
    sqlite3 -header -column "$DB_FILE" "
    SELECT r.role_name, COUNT(rp.permission_id) as permission_count
    FROM roles r
    LEFT JOIN role_permissions rp ON r.id = rp.role_id
    GROUP BY r.role_name
    ORDER BY r.role_name;
    "
}

main
