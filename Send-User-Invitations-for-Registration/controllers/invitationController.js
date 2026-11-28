const Invitation = require('../models/Invitation');
const TokenService = require('../services/tokenService');

class InvitationController {

  // Send invitation (email delivery is stubbed with a console log for this lab)
  static async sendInvitation(req, res) {
    try {
      const { email, role = 'user' } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        });
      }

      const result = await TokenService.createInvitation(email, role);

      console.log(`[EMAIL STUB] Invitation link for ${email}: ${result.invitationUrl}`);

      res.status(201).json({
        success: true,
        message: 'Invitation created successfully',
        data: {
          invitationId: result.invitation._id,
          email,
          role,
          expiresAt: result.invitation.expiresAt,
          invitationUrl: result.invitationUrl
        }
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async listInvitations(req, res) {
    try {
      const invitations = await Invitation.find().sort({ createdAt: -1 });
      res.json({
        success: true,
        data: invitations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve invitations'
      });
    }
  }

  static async revokeInvitation(req, res) {
    try {
      const invitation = await Invitation.findByIdAndUpdate(
        req.params.id,
        { status: 'revoked' },
        { new: true }
      );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message: 'Invitation not found'
        });
      }

      res.json({
        success: true,
        message: 'Invitation revoked successfully',
        data: invitation
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to revoke invitation'
      });
    }
  }
}

module.exports = InvitationController;
