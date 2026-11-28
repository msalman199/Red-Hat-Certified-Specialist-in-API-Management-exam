require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const InvitationController = require('./controllers/invitationController');
const RegistrationController = require('./controllers/registrationController');

const app = express();
app.use(express.json());

// Invitation management endpoints
app.post('/api/invitations', InvitationController.sendInvitation);
app.get('/api/invitations', InvitationController.listInvitations);
app.patch('/api/invitations/:id/revoke', InvitationController.revokeInvitation);

// Registration endpoints
app.get('/api/registration/validate', RegistrationController.validateInvitation);
app.post('/api/registration/complete', RegistrationController.completeRegistration);
app.get('/register', RegistrationController.getRegistrationForm);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(process.env.PORT, () => {
      console.log(`Server running on ${process.env.BASE_URL}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
