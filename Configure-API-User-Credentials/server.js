const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'lab-jwt-secret-key';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage (for lab purposes only; use a real database in production)
const users = [];
const apiKeys = [];

// Helper functions
const generateApiKey = () => 'ak_' + uuidv4().replace(/-/g, '');

const findUserKeys = (userId) => apiKeys.filter(k => k.userId === userId);

// JWT authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// API key authentication middleware
const authenticateApiKey = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: 'API key required' });
    }

    const keyRecord = apiKeys.find(k => k.key === apiKey && k.isActive);
    if (!keyRecord) {
        return res.status(401).json({ error: 'Invalid API key' });
    }

    if (new Date() > new Date(keyRecord.expiresAt)) {
        return res.status(401).json({ error: 'API key expired' });
    }

    keyRecord.lastUsed = new Date().toISOString();
    req.apiKey = keyRecord;
    next();
};

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'API Server is running', timestamp: new Date().toISOString() });
});

// User registration
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        if (users.find(u => u.username === username)) {
            return res.status(409).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = { id: uuidv4(), username, password: hashedPassword };
        users.push(user);

        const apiKey = {
            id: uuidv4(),
            userId: user.id,
            key: generateApiKey(),
            name: 'Default API Key',
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            isActive: true,
            lastUsed: null
        };
        apiKeys.push(apiKey);

        res.status(201).json({
            message: 'User registered successfully',
            user: { id: user.id, username: user.username },
            apiKey: { key: apiKey.key, expiresAt: apiKey.expiresAt }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(u => u.username === username);

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// List user's API keys
app.get('/api/keys', authenticateToken, (req, res) => {
    const userKeys = findUserKeys(req.user.userId).map(k => ({
        id: k.id,
        name: k.name,
        key: k.key.substring(0, 8) + '...' + k.key.substring(k.key.length - 4),
        createdAt: k.createdAt,
        expiresAt: k.expiresAt,
        isActive: k.isActive,
        lastUsed: k.lastUsed
    }));

    res.json({ apiKeys: userKeys });
});

// Generate a new API key
app.post('/api/keys', authenticateToken, (req, res) => {
    const { name, expirationDays = 30 } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'API key name is required' });
    }

    const apiKey = {
        id: uuidv4(),
        userId: req.user.userId,
        key: generateApiKey(),
        name,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        lastUsed: null
    };
    apiKeys.push(apiKey);

    res.status(201).json({
        message: 'API key generated successfully',
        apiKey: { id: apiKey.id, key: apiKey.key, name: apiKey.name, expiresAt: apiKey.expiresAt }
    });
});

// Revoke an API key
app.delete('/api/keys/:keyId', authenticateToken, (req, res) => {
    const apiKey = apiKeys.find(k => k.id === req.params.keyId && k.userId === req.user.userId);
    if (!apiKey) {
        return res.status(404).json({ error: 'API key not found' });
    }
    apiKey.isActive = false;
    res.json({ message: 'API key revoked successfully' });
});

// Renew an API key (extend expiration)
app.put('/api/keys/:keyId/renew', authenticateToken, (req, res) => {
    const { extensionDays = 30 } = req.body;
    const apiKey = apiKeys.find(k => k.id === req.params.keyId && k.userId === req.user.userId);

    if (!apiKey) {
        return res.status(404).json({ error: 'API key not found' });
    }

    const base = new Date(apiKey.expiresAt) > new Date() ? new Date(apiKey.expiresAt) : new Date();
    apiKey.expiresAt = new Date(base.getTime() + extensionDays * 24 * 60 * 60 * 1000).toISOString();
    apiKey.isActive = true;

    res.json({ message: 'API key renewed successfully', keyId: apiKey.id, newExpirationDate: apiKey.expiresAt });
});

// Rotate an API key (issue a new key value, keep metadata)
app.put('/api/keys/:keyId/rotate', authenticateToken, (req, res) => {
    const apiKey = apiKeys.find(k => k.id === req.params.keyId && k.userId === req.user.userId);

    if (!apiKey) {
        return res.status(404).json({ error: 'API key not found' });
    }

    apiKey.key = generateApiKey();
    apiKey.lastUsed = null;

    res.json({ message: 'API key rotated successfully', keyId: apiKey.id, newKey: apiKey.key });
});

// Protected endpoint that requires a valid API key
app.get('/api/protected', authenticateApiKey, (req, res) => {
    res.json({
        message: 'Access granted! This is a protected endpoint.',
        apiKeyId: req.apiKey.id,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`API Server running on port ${PORT}`);
});
