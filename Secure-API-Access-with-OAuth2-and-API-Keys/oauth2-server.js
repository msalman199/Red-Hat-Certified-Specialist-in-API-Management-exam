const express = require('express');
const OAuth2Server = require('oauth2-server');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// In-memory storage for demo purposes
const clients = {
  'demo-client': {
    id: 'demo-client',
    clientSecret: 'demo-secret',
    grants: ['authorization_code', 'refresh_token', 'client_credentials'],
    redirectUris: ['http://localhost:3001/callback']
  }
};

const users = {
  'testuser': {
    id: 'testuser',
    username: 'testuser',
    password: 'testpass'
  }
};

const tokens = {};
const authorizationCodes = {};

// OAuth2 model implementation
const model = {
  // Client methods
  getClient: async (clientId, clientSecret) => {
    const client = clients[clientId];
    if (!client) return false;
    
    if (clientSecret && client.clientSecret !== clientSecret) {
      return false;
    }
    
    return {
      id: client.id,
      grants: client.grants,
      redirectUris: client.redirectUris
    };
  },

  // User methods
  getUser: async (username, password) => {
    const user = users[username];
    if (!user || user.password !== password) {
      return false;
    }
    return { id: user.id, username: user.username };
  },

  // Authorization code methods
  saveAuthorizationCode: async (code, client, user) => {
    authorizationCodes[code.authorizationCode] = {
      authorizationCode: code.authorizationCode,
      expiresAt: code.expiresAt,
      redirectUri: code.redirectUri,
      scope: code.scope,
      client: client,
      user: user
    };
    return authorizationCodes[code.authorizationCode];
  },

  getAuthorizationCode: async (authorizationCode) => {
    return authorizationCodes[authorizationCode];
  },

  revokeAuthorizationCode: async (code) => {
    delete authorizationCodes[code.authorizationCode];
    return true;
  },

  // Access token methods
  saveToken: async (token, client, user) => {
    tokens[token.accessToken] = {
      accessToken: token.accessToken,
      accessTokenExpiresAt: token.accessTokenExpiresAt,
      refreshToken: token.refreshToken,
      refreshTokenExpiresAt: token.refreshTokenExpiresAt,
      scope: token.scope,
      client: client,
      user: user
    };
    return tokens[token.accessToken];
  },

  getAccessToken: async (accessToken) => {
    return tokens[accessToken];
  },

  getRefreshToken: async (refreshToken) => {
    for (let token of Object.values(tokens)) {
      if (token.refreshToken === refreshToken) {
        return token;
      }
    }
    return false;
  },

  revokeToken: async (token) => {
    delete tokens[token.accessToken];
    return true;
  }
};

// Initialize OAuth2 server
const oauth = new OAuth2Server({
  model: model,
  accessTokenLifetime: 3600,
  refreshTokenLifetime: 86400,
  allowBearerTokensInQueryString: true
});

// OAuth2 endpoints
app.get('/oauth/authorize', (req, res) => {
  const request = new OAuth2Server.Request(req);
  const response = new OAuth2Server.Response(res);

  return oauth.authorize(request, response)
    .then((code) => {
      res.json(code);
    })
    .catch((err) => {
      res.status(err.code || 500).json(err);
    });
});

app.post('/oauth/token', (req, res) => {
  const request = new OAuth2Server.Request(req);
  const response = new OAuth2Server.Response(res);

  return oauth.token(request, response)
    .then((token) => {
      res.json(token);
    })
    .catch((err) => {
      res.status(err.code || 500).json(err);
    });
});

// Protected API endpoint
app.get('/api/protected', (req, res, next) => {
  const request = new OAuth2Server.Request(req);
  const response = new OAuth2Server.Response(res);

  return oauth.authenticate(request, response)
    .then((token) => {
      res.json({
        message: 'Access granted to protected resource',
        user: token.user.username,
        scope: token.scope
      });
    })
    .catch((err) => {
      res.status(err.code || 500).json(err);
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`OAuth2 server running on port ${PORT}`);
});
