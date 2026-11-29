const ApplicationState = require('../models/ApplicationState');
const database = require('./database');

class AdvancedStateManager {
    static async suspendApplicationWithScheduledReactivation(applicationId, suspensionReason, reactivationDate, changedBy) {
        const application = await ApplicationState.updateApplicationState(
            applicationId,
            ApplicationState.VALID_STATES.SUSPENDED,
            `${suspensionReason} - Scheduled reactivation: ${reactivationDate}`,
            changedBy
        );

        console.log(`Application ${applicationId} suspended until ${reactivationDate}`);

        return {
            application,
            scheduledReactivation: reactivationDate,
            message: 'Application suspended with scheduled reactivation'
        };
    }

    static async bulkStateUpdate(applicationIds, newState, reason, changedBy) {
        const results = [];
        const errors = [];

        for (const id of applicationIds) {
            try {
                const application = await ApplicationState.updateApplicationState(
                    id, newState, reason, changedBy
                );
                results.push({ id, success: true, application });
            } catch (error) {
                errors.push({ id, success: false, error: error.message });
            }
        }

        return {
            successful: results,
            failed: errors,
            summary: {
                total: applicationIds.length,
                successful: results.length,
                failed: errors.length
            }
        };
    }

    static async getApplicationsRequiringAttention() {
        const suspendedApps = await ApplicationState.getApplicationsByState('SUSPENDED');

        const longRegisteredQuery = `
            SELECT a.*,
                   julianday('now') - julianday(a.created_at) as days_registered
            FROM applications a
            WHERE a.current_state = 'REGISTERED'
            AND julianday('now') - julianday(a.created_at) > 7
            ORDER BY a.created_at ASC
        `;

        const longRegistered = await database.query(longRegisteredQuery);

        return {
            suspended: suspendedApps,
            longRegistered: longRegistered,
            summary: {
                suspendedCount: suspendedApps.length,
                longRegisteredCount: longRegistered.length
            }
        };
    }

    static async cancelApplicationWithCleanup(applicationId, reason, changedBy) {
        const application = await ApplicationState.updateApplicationState(
            applicationId,
            ApplicationState.VALID_STATES.CANCELED,
            reason,
            changedBy
        );

        const cleanupResult = await this.performCancellationCleanup(applicationId);

        return {
            application,
            cleanup: cleanupResult,
            message: 'Application canceled and cleanup completed'
        };
    }

    static async performCancellationCleanup(applicationId) {
        // In a production system this would revoke API keys, remove associated
        // resources, send notifications, and archive historical data. For this
        // lab, we simulate the steps and record that cleanup ran by clearing
        // the stored api_key so it can no longer be used for authentication.
        const steps = [];

        await database.run(
            `UPDATE applications SET api_key = NULL WHERE id = ?`,
            [applicationId]
        );
        steps.push('api_key_revoked');

        console.log(`Performing cancellation cleanup for application ${applicationId}`);
        console.log(`Cleanup steps completed: ${steps.join(', ')}`);

        return {
            applicationId,
            stepsCompleted: steps,
            completedAt: new Date().toISOString()
        };
    }
}

module.exports = AdvancedStateManager;
