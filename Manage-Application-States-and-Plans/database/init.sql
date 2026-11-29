CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_email VARCHAR(255) NOT NULL,
    api_key VARCHAR(255) UNIQUE,
    current_state VARCHAR(50) DEFAULT 'REGISTERED',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS application_states (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER,
    state VARCHAR(50) NOT NULL,
    previous_state VARCHAR(50),
    reason TEXT,
    changed_by VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id)
);
