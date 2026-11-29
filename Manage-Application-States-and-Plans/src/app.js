const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const database = require('./utils/database');
const applicationRoutes = require('./routes/applications');

const app = express();
const port = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

app.use('/api/applications', applicationRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Application State Management API',
        version: '1.0.0',
        endpoints: {
            'GET /api/applications': 'Get all applications',
            'GET /api/applications/:id': 'Get specific application',
            'POST /api/applications': 'Create new application',
            'PUT /api/applications/:id/activate': 'Activate application',
            'PUT /api/applications/:id/suspend': 'Suspend application',
            'PUT /api/applications/:id/cancel': 'Cancel application',
            'GET /api/applications/:id/history': 'Get state history',
            'GET /api/applications/state/:state': 'Get applications by state'
        },
        validStates: ['REGISTERED', 'ACTIVE', 'SUSPENDED', 'CANCELED']
    });
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

async function start() {
    try {
        await database.connect();
        app.listen(port, () => {
            console.log(`Application State Management Server running on port ${port}`);
            console.log(`Health check: http://localhost:${port}/health`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

start();

module.exports = app;
