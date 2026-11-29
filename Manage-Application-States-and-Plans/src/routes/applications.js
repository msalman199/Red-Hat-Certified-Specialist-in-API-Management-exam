const express = require('express');
const ApplicationController = require('../controllers/ApplicationController');
const AdvancedStateManager = require('../utils/stateManager');
const router = express.Router();

router.get('/', ApplicationController.getAllApplications);
router.get('/state/:state', ApplicationController.getApplicationsByState);
router.get('/attention/list', async (req, res) => {
    try {
        const result = await AdvancedStateManager.getApplicationsRequiringAttention();
        res.json({ success: true, data: result, message: 'Applications requiring attention retrieved' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/bulk/state', async (req, res) => {
    try {
        const { applicationIds, state, reason } = req.body;
        const changedBy = req.headers['x-user-id'] || 'system';

        if (!Array.isArray(applicationIds) || !state) {
            return res.status(400).json({ success: false, message: 'applicationIds (array) and state are required' });
        }

        const result = await AdvancedStateManager.bulkStateUpdate(
            applicationIds, state.toUpperCase(), reason || 'Bulk state update', changedBy
        );
        res.json({ success: true, data: result, message: 'Bulk state update completed' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.put('/:id/cancel-with-cleanup', async (req, res) => {
    try {
        const { id } = req.params;
        const { reason = 'Application canceled with cleanup' } = req.body;
        const changedBy = req.headers['x-user-id'] || 'system';

        const result = await AdvancedStateManager.cancelApplicationWithCleanup(id, reason, changedBy);
        res.json({ success: true, data: result, message: result.message });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/:id', ApplicationController.getApplicationById);
router.post('/', ApplicationController.createApplication);
router.put('/:id/activate', ApplicationController.activateApplication);
router.put('/:id/suspend', ApplicationController.suspendApplication);
router.put('/:id/cancel', ApplicationController.cancelApplication);
router.get('/:id/history', ApplicationController.getStateHistory);

module.exports = router;
