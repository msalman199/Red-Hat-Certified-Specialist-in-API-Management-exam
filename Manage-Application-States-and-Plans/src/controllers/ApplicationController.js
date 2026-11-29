const ApplicationState = require('../models/ApplicationState');

class ApplicationController {
    static async getAllApplications(req, res) {
        try {
            const applications = await ApplicationState.getAllApplications();
            res.json({ success: true, data: applications, message: 'Applications retrieved successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getApplicationById(req, res) {
        try {
            const { id } = req.params;
            const application = await ApplicationState.getApplicationById(id);

            if (!application) {
                return res.status(404).json({ success: false, message: 'Application not found' });
            }

            res.json({ success: true, data: application, message: 'Application retrieved successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async createApplication(req, res) {
        try {
            const { name, description, owner_email } = req.body;

            if (!name || !owner_email) {
                return res.status(400).json({ success: false, message: 'Name and owner email are required' });
            }

            const application = await ApplicationState.createApplication({ name, description, owner_email });

            res.status(201).json({ success: true, data: application, message: 'Application created successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async activateApplication(req, res) {
        try {
            const { id } = req.params;
            const { reason = 'Application activated by user' } = req.body;
            const changedBy = req.headers['x-user-id'] || 'system';

            const application = await ApplicationState.updateApplicationState(
                id, ApplicationState.VALID_STATES.ACTIVE, reason, changedBy
            );

            res.json({ success: true, data: application, message: 'Application activated successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    static async suspendApplication(req, res) {
        try {
            const { id } = req.params;
            const { reason = 'Application suspended' } = req.body;
            const changedBy = req.headers['x-user-id'] || 'system';

            const application = await ApplicationState.updateApplicationState(
                id, ApplicationState.VALID_STATES.SUSPENDED, reason, changedBy
            );

            res.json({ success: true, data: application, message: 'Application suspended successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    static async cancelApplication(req, res) {
        try {
            const { id } = req.params;
            const { reason = 'Application canceled' } = req.body;
            const changedBy = req.headers['x-user-id'] || 'system';

            const application = await ApplicationState.updateApplicationState(
                id, ApplicationState.VALID_STATES.CANCELED, reason, changedBy
            );

            res.json({ success: true, data: application, message: 'Application canceled successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    static async getStateHistory(req, res) {
        try {
            const { id } = req.params;
            const history = await ApplicationState.getStateHistory(id);

            res.json({ success: true, data: history, message: 'State history retrieved successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getApplicationsByState(req, res) {
        try {
            const { state } = req.params;
            const applications = await ApplicationState.getApplicationsByState(state.toUpperCase());

            res.json({ success: true, data: applications, message: `Applications with state ${state} retrieved successfully` });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = ApplicationController;
