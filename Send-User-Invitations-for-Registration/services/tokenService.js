const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Invitation = require('../models/Invitation');

class TokenService {

  // Generate a signed JWT that identifies the invitation (short-lived proof of intent)
  static generateInvitationJWT(email, role) {
    return jwt.sign(
      { email, role, type: 'invitation' },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_INVITATION_EXPIRY,
        issuer: 'invitation-system',
        audience: 'user-registration'
      }
    );
  }

  static verifyInvitationJWT(jwtToken) {
    return jwt.verify(jwtToken, process.env.JWT_SECRET, {
      issuer: 'invitation-system',
      audience: 'user-registration'
    });
  }

  // Random, unguessable token stored in the database as the single-use identifier
  static generateSecureToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  static async createInvitation(email, role = 'user') {
    const existing = await Invitation.findOne({
      email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (existing) {
      throw new Error('An active invitation already exists for this email');
    }

    const dbToken = this.generateSecureToken();
    const jwtToken = this.generateInvitationJWT(email, role);

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + parseInt(process.env.INVITATION_EXPIRY_HOURS, 10));

    const invitation = new Invitation({
      email,
      token: dbToken,
      role,
      expiresAt
    });

    await invitation.save();

    return {
      invitation,
      jwtToken,
      invitationUrl: `${process.env.BASE_URL}/register?token=${jwtToken}&id=${dbToken}`
    };
  }

  static async validateInvitation(jwtToken, invitationId) {
    const decoded = this.verifyInvitationJWT(jwtToken);

    const invitation = await Invitation.findOne({
      token: invitationId,
      email: decoded.email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (!invitation) {
      throw new Error('Invitation not found, already used, or expired');
    }

    return { invitation, decoded };
  }
}

module.exports = TokenService;
