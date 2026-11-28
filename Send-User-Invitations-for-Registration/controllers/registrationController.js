const crypto = require('crypto');
const User = require('../models/User');
const TokenService = require('../services/tokenService');

class RegistrationController {

  static async validateInvitation(req, res) {
    try {
      const { token, id } = req.query;

      if (!token || !id) {
        return res.status(400).json({
          success: false,
          message: 'Token and invitation id are required'
        });
      }

      const { invitation } = await TokenService.validateInvitation(token, id);

      res.json({
        success: true,
        message: 'Invitation is valid',
        data: {
          email: invitation.email,
          role: invitation.role,
          expiresAt: invitation.expiresAt
        }
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async completeRegistration(req, res) {
    try {
      const { token, id, firstName, lastName, password, confirmPassword } = req.body;

      if (!token || !id || !firstName || !lastName || !password || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'Passwords do not match'
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 8 characters long'
        });
      }

      const { invitation } = await TokenService.validateInvitation(token, id);

      const existingUser = await User.findOne({ email: invitation.email });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User already exists'
        });
      }

      // Simple salted hash for lab purposes (use bcrypt in production systems)
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = crypto
        .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
        .toString('hex') + ':' + salt;

      const newUser = new User({
        email: invitation.email,
        firstName,
        lastName,
        passwordHash,
        role: invitation.role
      });

      await newUser.save();

      invitation.status = 'accepted';
      invitation.acceptedAt = new Date();
      await invitation.save();

      res.status(201).json({
        success: true,
        message: 'Registration completed successfully',
        data: {
          user: {
            id: newUser._id,
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            role: newUser.role
          }
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Registration failed'
      });
    }
  }

  static async getRegistrationForm(req, res) {
    const { token, id } = req.query;

    if (!token || !id) {
      return res.status(400).send('<html><body><h1>Invalid invitation link</h1></body></html>');
    }

    try {
      const { invitation } = await TokenService.validateInvitation(token, id);

      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Complete Registration</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; }
                .form-group { margin-bottom: 15px; }
                label { display: block; margin-bottom: 5px; font-weight: bold; }
                input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
                button { background: #007bff; color: white; padding: 12px 30px; border: none; border-radius: 4px; cursor: pointer; }
                button:hover { background: #0056b3; }
                .info { background: #e7f3ff; padding: 15px; border-radius: 4px; margin-bottom: 20px; }
                .error { color: red; margin-top: 10px; }
                .success { color: green; margin-top: 10px; }
            </style>
        </head>
        <body>
            <h1>Complete Your Registration</h1>

            <div class="info">
                <p><strong>Email:</strong> ${invitation.email}</p>
                <p><strong>Role:</strong> ${invitation.role}</p>
            </div>

            <form id="registrationForm">
                <div class="form-group">
                    <label for="firstName">First Name:</label>
                    <input type="text" id="firstName" name="firstName" required>
                </div>

                <div class="form-group">
                    <label for="lastName">Last Name:</label>
                    <input type="text" id="lastName" name="lastName" required>
                </div>

                <div class="form-group">
                    <label for="password">Password:</label>
                    <input type="password" id="password" name="password" required minlength="8">
                </div>

                <div class="form-group">
                    <label for="confirmPassword">Confirm Password:</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" required>
                </div>

                <button type="submit">Complete Registration</button>

                <div id="message"></div>
            </form>

            <script>
                const invitationToken = ${JSON.stringify(token)};
                const invitationId = ${JSON.stringify(id)};

                document.getElementById('registrationForm').addEventListener('submit', async (e) => {
                    e.preventDefault();

                    const messageDiv = document.getElementById('message');
                    messageDiv.textContent = '';
                    messageDiv.className = '';

                    // Map form field names directly to the API's expected JSON keys
                    // (firstName, lastName) so the frontend and backend schemas agree.
                    const firstName = document.getElementById('firstName').value.trim();
                    const lastName = document.getElementById('lastName').value.trim();
                    const password = document.getElementById('password').value;
                    const confirmPassword = document.getElementById('confirmPassword').value;

                    if (password !== confirmPassword) {
                        messageDiv.textContent = 'Passwords do not match';
                        messageDiv.className = 'error';
                        return;
                    }

                    try {
                        const response = await fetch('/api/registration/complete', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                token: invitationToken,
                                id: invitationId,
                                firstName,
                                lastName,
                                password,
                                confirmPassword
                            })
                        });

                        const result = await response.json();

                        if (result.success) {
                            messageDiv.textContent = 'Registration complete. You may now close this page.';
                            messageDiv.className = 'success';
                            document.getElementById('registrationForm').reset();
                        } else {
                            messageDiv.textContent = result.message || 'Registration failed';
                            messageDiv.className = 'error';
                        }
                    } catch (err) {
                        messageDiv.textContent = 'Network error: could not reach the server';
                        messageDiv.className = 'error';
                    }
                });
            </script>
        </body>
        </html>
      `);

    } catch (error) {
      res.status(400).send(`<html><body><h1>Invalid or expired invitation</h1><p>${error.message}</p></body></html>`);
    }
  }
}

module.exports = RegistrationController;
