const database = require('../utils/database');

const VALID_STATES = {
    REGISTERED: 'REGISTERED',
    ACTIVE: 'ACTIVE',
    SUSPENDED: 'SUSPENDED',
    CANCELED: 'CANCELED'
};

const STATE_TRANSITIONS = {
    REGISTERED: ['ACTIVE', 'CANCELED'],
    ACTIVE: ['SUSPENDED', 'CANCELED'],
    SUSPENDED: ['ACTIVE', 'CANCELED'],
    CANCELED: []
};

class ApplicationState {
    static VALID_STATES = VALID_STATES;
    static STATE_TRANSITIONS = STATE_TRANSITIONS;

    static async getAllApplications() {
        const query = `SELECT * FROM applications ORDER BY created_at DESC`;
        return await database.query(query);
    }

    static async getApplicationById(id) {
        const query = `SELECT * FROM applications WHERE id = ?`;
        const results = await database.query(query, [id]);
        return results.length > 0 ? results[0] : null;
    }

    static async createApplication(applicationData) {
        const { name, description, owner_email } = applicationData;
        const api_key = this.generateApiKey();

        const query = `
            INSERT INTO applications (name, description, owner_email, api_key, current_state)
            VALUES (?, ?, ?, ?, ?)
        `;

        const result = await database.run(query, [
            name, description, owner_email, api_key, VALID_STATES.REGISTERED
        ]);

        await this.logStateChange(result.id, VALID_STATES.REGISTERED, null, 'Application created', 'system');

        return await this.getApplicationById(result.id);
    }

    static async updateApplicationState(id, newState, reason, changedBy) {
        if (!Object.values(VALID_STATES).includes(newState)) {
            throw new Error(`Invalid state: ${newState}`);
        }

        const application = await this.getApplicationById(id);
        if (!application) {
            throw new Error('Application not found');
        }

        const currentState = application.current_state;
        if (!this.isValidTransition(currentState, newState)) {
            throw new Error(`Invalid state transition from ${currentState} to ${newState}`);
        }

        const updateQuery = `
            UPDATE applications
            SET current_state = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;
        await database.run(updateQuery, [newState, id]);

        await this.logStateChange(id, newState, currentState, reason, changedBy);

        return await this.getApplicationById(id);
    }

    static async getStateHistory(applicationId) {
        const query = `
            SELECT * FROM application_states
            WHERE application_id = ?
            ORDER BY created_at DESC
        `;
        return await database.query(query, [applicationId]);
    }

    static async logStateChange(applicationId, newState, previousState, reason, changedBy) {
        const query = `
            INSERT INTO application_states (application_id, state, previous_state, reason, changed_by)
            VALUES (?, ?, ?, ?, ?)
        `;
        await database.run(query, [applicationId, newState, previousState, reason, changedBy]);
    }

    static isValidTransition(currentState, newState) {
        if (currentState === newState) {
            return false;
        }
        const allowedTransitions = STATE_TRANSITIONS[currentState] || [];
        return allowedTransitions.includes(newState);
    }

    static generateApiKey() {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substring(2);
        return `api_key_${timestamp}_${random}`;
    }

    static async getApplicationsByState(state) {
        if (!Object.values(VALID_STATES).includes(state)) {
            throw new Error(`Invalid state: ${state}`);
        }

        const query = `
            SELECT * FROM applications
            WHERE current_state = ?
            ORDER BY updated_at DESC
        `;
        return await database.query(query, [state]);
    }
}

module.exports = ApplicationState;
