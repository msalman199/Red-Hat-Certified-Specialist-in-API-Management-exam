const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const KONG_ADMIN_URL = 'http://localhost:8001';

// Self-service registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, company } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: 'Username and email are required' });
    }

    // Create consumer in Kong (custom_id is optional metadata)
    await axios.post(`${KONG_ADMIN_URL}/consumers`, {
      username: username,
      custom_id: email,
      tags: ['self-service', 'developer-portal']
    });

    // Generate an API key for the new consumer
    const keyResponse = await axios.post(
      `${KONG_ADMIN_URL}/consumers/${username}/key-auth`,
      {}
    );

    res.json({
      success: true,
      username: username,
      company: company || null,
      api_key: keyResponse.data.key,
      message: 'Registration successful. Your API key has been generated.'
    });

  } catch (error) {
    const status = error.response?.status || 500;
    const details = error.response?.data?.message || error.message;
    console.error('Registration error:', details);
    res.status(status).json({
      error: 'Registration failed',
      details: details
    });
  }
});

// Get consumer information
app.get('/api/consumer/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const response = await axios.get(`${KONG_ADMIN_URL}/consumers/${username}`);
    res.json({ consumer: response.data });
  } catch (error) {
    res.status(404).json({ error: 'Consumer not found' });
  }
});

// List API keys for a consumer
app.get('/api/keys/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const response = await axios.get(`${KONG_ADMIN_URL}/consumers/${username}/key-auth`);
    res.json({
      keys: response.data.data,
      total: response.data.data.length
    });
  } catch (error) {
    res.status(404).json({ error: 'Failed to retrieve API keys. Does this consumer exist?' });
  }
});

// Generate a new API key for an existing consumer
app.post('/api/keys/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const response = await axios.post(`${KONG_ADMIN_URL}/consumers/${username}/key-auth`, {});
    res.json({
      success: true,
      key: response.data,
      message: 'New API key generated successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate new API key' });
  }
});

// Revoke (delete) an API key
app.delete('/api/keys/:username/:keyId', async (req, res) => {
  try {
    const { username, keyId } = req.params;
    await axios.delete(`${KONG_ADMIN_URL}/consumers/${username}/key-auth/${keyId}`);
    res.json({ success: true, message: 'API key revoked successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to revoke API key' });
  }
});

// Usage statistics endpoint.
// Kong's open-source edition does not ship built-in per-consumer analytics,
// so this endpoint reports real consumer/key data from Kong and pairs it
// with simulated traffic counters to demonstrate what a usage dashboard displays.
app.get('/api/usage/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const consumerResponse = await axios.get(`${KONG_ADMIN_URL}/consumers/${username}`);
    const consumer = consumerResponse.data;

    const keysResponse = await axios.get(`${KONG_ADMIN_URL}/consumers/${username}/key-auth`);
    const apiKeys = keysResponse.data.data;

    const requestsMade = Math.floor(Math.random() * 500);
    const requestsLimit = 1000;

    const usageStats = {
      username: consumer.username,
      consumer_id: consumer.id,
      active_keys: apiKeys.length,
      current_period: {
        requests_made: requestsMade,
        requests_limit: requestsLimit,
        percent_used: Math.round((requestsMade / requestsLimit) * 100),
        data_transferred_mb: Number((Math.random() * 100).toFixed(2)),
        last_request: new Date(Date.now() - Math.random() * 86400000).toISOString()
      },
      monthly_stats: {
        total_requests: Math.floor(Math.random() * 10000),
        avg_response_time_ms: Math.floor(Math.random() * 200 + 50),
        error_rate_percent: Number((Math.random() * 5).toFixed(2))
      }
    };

    res.json(usageStats);

  } catch (error) {
    res.status(404).json({ error: 'Usage data unavailable. Verify the username exists.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Developer portal backend running on port ${PORT}`);
});
