const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Authorization form
app.get('/authorize', (req, res) => {
  const { client_id, redirect_uri, response_type, scope, state } = req.query;
  
  const authForm = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>OAuth2 Authorization</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 400px; margin: 50px auto; padding: 20px; }
            .form-group { margin-bottom: 15px; }
            label { display: block; margin-bottom: 5px; }
            input { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
            button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
            button:hover { background: #0056b3; }
        </style>
    </head>
    <body>
        <h2>Authorize Application</h2>
        <p>Application <strong>${client_id}</strong> is requesting access to your account.</p>
        <form method="post" action="/authorize">
            <input type="hidden" name="client_id" value="${client_id}">
            <input type="hidden" name="redirect_uri" value="${redirect_uri}">
            <input type="hidden" name="response_type" value="${response_type}">
            <input type="hidden" name="scope" value="${scope}">
            <input type="hidden" name="state" value="${state}">
            
            <div class="form-group">
                <label for="username">Username:</label>
                <input type="text" id="username" name="username" required>
            </div>
            
            <div class="form-group">
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" required>
            </div>
            
            <button type="submit">Authorize</button>
        </form>
    </body>
    </html>
  `;
  
  res.send(authForm);
});

// Handle authorization
app.post('/authorize', async (req, res) => {
  const { username, password, client_id, redirect_uri, state } = req.body;
  
  // Simple validation (in production, use proper authentication)
  if (username === 'testuser' && password === 'testpass') {
    // Generate authorization code
    const authCode = Math.random().toString(36).substring(2, 15);
    const redirectUrl = `${redirect_uri}?code=${authCode}&state=${state}`;
    res.redirect(redirectUrl);
  } else {
    res.status(401).send('Invalid credentials');
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Authorization server running on port ${PORT}`);
});
