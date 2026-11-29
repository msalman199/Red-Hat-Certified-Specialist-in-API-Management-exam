const express = require('express');
const crypto = require('crypto');
const helmet = require('helmet');
const cors = require('cors');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// In-memory storage for API keys
const apiKeys = {
  'basic-key-123': {
    id: 'basic-key-123',
    name: 'Basic Access Key',
    level: 'basic',
    permissions: ['read'],
    rateLimit: 100, // requests per hour
    createdAt: new Date(),
    isActive: true
  },
  'premium-key-456': {
    id: 'premium-key-456',
    name: 'Premium Access Key',
    level: 'premium',
    permissions: ['read', 'write'],
    rateLimit: 1000,
    createdAt: new Date(),
    isActive: true
  },
  'admin-key-789': {
    id: 'admin-key-789',
    name: 'Admin Access Key',
    level: 'admin',
    permissions: ['read', 'write', 'delete', 'admin'],
    rateLimit: 10000,
    createdAt: new Date(),
    isActive: true
  }
};

// Rate limiting storage
const rateLimitStore = {};

// Middleware to validate API key
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  
  if (!apiKey) {
    return res.status(401).json({
      error: 'API key required',
      message: 'Please provide an API key in the X-API-Key header or api_key query parameter'
    });
  }
  
  const keyData = apiKeys[apiKey];
  if (!keyData || !keyData.isActive) {
    return res.status(401).json({
      error: 'Invalid API key',
      message: 'The provided API key is invalid or inactive'
    });
  }
  
  // Rate limiting check
  const now = Date.now();
  const hourAgo = now - (60 * 60 * 1000);
  
  if (!rateLimitStore[apiKey]) {
    rateLimitStore[apiKey] = [];
  }
  
  // Clean old requests
  rateLimitStore[apiKey] = rateLimitStore[apiKey].filter(timestamp => timestamp > hourAgo);
  
  if (rateLimitStore[apiKey].length >= keyData.rateLimit) {
    return res.status(429).json({
      error: 'Rate limit exceeded',
      message: `Rate limit of ${keyData.rateLimit} requests per hour exceeded`
    });
  }
  
  // Add current request
  rateLimitStore[apiKey].push(now);
  
  // Attach key data to request
  req.apiKey = keyData;
  next();
};

// Middleware to check permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.apiKey.permissions.includes(permission)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: `This operation requires '${permission}' permission`
      });
    }
    next();
  };
};

// API endpoints with different access levels

// Public endpoint (no authentication required)
app.get('/api/public', (req, res) => {
  res.json({
    message: 'This is a public endpoint',
    timestamp: new Date().toISOString()
  });
});

// Basic read endpoint
app.get('/api/data', validateApiKey, requirePermission('read'), (req, res) => {
  res.json({
    message: 'Data retrieved successfully',
    data: [
      { id: 1, name: 'Item 1', value: 100 },
      { id: 2, name: 'Item 2', value: 200 },
      { id: 3, name: 'Item 3', value: 300 }
    ],
    accessLevel: req.apiKey.level,
    remainingRequests: req.apiKey.rateLimit - rateLimitStore[req.apiKey.id].length
  });
});

// Write endpoint (premium and admin only)
app.post('/api/data', validateApiKey, requirePermission('write'), (req, res) => {
  const { name, value } = req.body;
  
  if (!name || !value) {
    return res.status(400).json({
      error: 'Missing required fields',
      message: 'Both name and value are required'
    });
  }
  
  const newItem = {
    id: Date.now(),
    name,
    value: parseInt(value),
    createdBy: req.apiKey.level,
    createdAt: new Date().toISOString()
  };
  
  res.status(201).json({
    message: 'Data created successfully',
    data: newItem,
    accessLevel: req.apiKey.level
  });
});

// Delete endpoint (admin only)
app.delete('/api/data/:id', validateApiKey, requirePermission('delete'), (req, res) => {
  const { id } = req.params;
  
  res.json({
    message: `Item ${id} deleted successfully`,
    deletedBy: req.apiKey.level,
    timestamp: new Date().toISOString()
  });
});

// Admin endpoint
app.get('/api/admin/keys', validateApiKey, requirePermission('admin'), (req, res) => {
  const keysSummary = Object.values(apiKeys).map(key => ({
    id: key.id,
    name: key.name,
    level: key.level,
    permissions: key.permissions,
    rateLimit: key.rateLimit,
    currentUsage: rateLimitStore[key.id] ? rateLimitStore[key.id].length : 0,
    isActive: key.isActive
  }));
  
  res.json({
    message: 'API keys retrieved successfully',
    keys: keysSummary
  });
});

// Generate new API key (admin only)
app.post('/api/admin/keys', validateApiKey, requirePermission('admin'), (req, res) => {
  const { name, level, permissions, rateLimit } = req.body;
  
  const newKeyId = `${level}-key-${crypto.randomBytes(4).toString('hex')}`;
  const newKey = {
    id: newKeyId,
    name: name || `${level} Key`,
    level: level || 'basic',
    permissions: permissions || ['read'],
    rateLimit: rateLimit || 100,
    createdAt: new Date(),
    isActive: true
  };
  
  apiKeys[newKeyId] = newKey;
  
  res.status(201).json({
    message: 'API key created successfully',
    apiKey: newKey
  });
});

// Key information endpoint
app.get('/api/key-info', validateApiKey, (req, res) => {
  res.json({
    keyInfo: {
      id: req.apiKey.id,
      name: req.apiKey.name,
      level: req.apiKey.level,
      permissions: req.apiKey.permissions,
      rateLimit: req.apiKey.rateLimit,
      currentUsage: rateLimitStore[req.apiKey.id] ? rateLimitStore[req.apiKey.id].length : 0,
      remainingRequests: req.apiKey.rateLimit - (rateLimitStore[req.apiKey.id] ? rateLimitStore[req.apiKey.id].length : 0)
    }
  });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`API Key server running on port ${PORT}`);
  console.log('\nAvailable API Keys:');
  Object.values(apiKeys).forEach(key => {
    console.log(`- ${key.id} (${key.level}): ${key.permissions.join(', ')}`);
  });
});
