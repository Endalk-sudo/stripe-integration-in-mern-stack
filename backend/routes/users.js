/**
 * USER ROUTES - User Profile and Subscription Management API Endpoints
 *
 * Defines all user-related API routes for profile management and subscription access.
 * Provides endpoints for viewing and updating user information and subscription details.
 *
 * Route Structure:
 * - GET /profile: Retrieve user profile information
 * - PUT /profile: Update user profile (name fields only)
 * - GET /subscription: Get detailed subscription information
 *
 * Security Features:
 * - All routes protected by authentication middleware
 * - Users can only access/modify their own data
 * - Input validation for profile updates
 *
 * Data Access Pattern:
 * - Profile routes use userController for business logic
 * - Subscription route has inline logic (could be extracted to controller)
 * - All routes require valid JWT authentication
 *
 * Integration Points:
 * - User model: Profile data and authentication
 * - Subscription model: Subscription details and status
 * - auth middleware: JWT token verification
 * - express-validator: Input validation for updates
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

/**
 * GLOBAL AUTHENTICATION MIDDLEWARE
 *
 * Applies authentication requirement to all user routes.
 * Ensures only authenticated users can access profile and subscription data.
 */
router.use(auth);

/**
 * GET USER PROFILE ROUTE
 *
 * Retrieves comprehensive profile information for the authenticated user.
 * Includes basic profile data, subscription status, and account metadata.
 *
 * @route GET /api/users/profile
 * @access Private (requires authentication)
 * @middleware auth
 * @returns {Object} User profile data with subscription information
 *
 * Response includes:
 * - Personal information (name, email)
 * - Subscription status and current plan
 * - Stripe customer ID and account creation date
 */
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        subscriptionStatus: user.subscriptionStatus,
        currentPlan: user.currentPlan,
        stripeCustomerId: user.stripeCustomerId,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

/**
 * UPDATE USER PROFILE ROUTE
 *
 * Updates modifiable user profile information.
 * Currently supports updating first name and last name only.
 *
 * @route PUT /api/users/profile
 * @access Private (requires authentication)
 * @middleware auth, express-validator
 * @param {string} [req.body.firstName] - Updated first name (optional)
 * @param {string} [req.body.lastName] - Updated last name (optional)
 * @returns {Object} Updated user profile data
 *
 * Validation:
 * - Names must be at least 2 characters if provided
 * - Database validation ensures data integrity
 * - Only specified fields are updated
 */
router.put('/profile', [
  body('firstName')
    .optional()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .optional()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
], async (req, res) => {
  try {
    const { firstName, lastName } = req.body;

    // Find user and update
    const user = await User.findByIdAndUpdate(
      req.userId,
      { firstName, lastName },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        subscriptionStatus: user.subscriptionStatus,
        currentPlan: user.currentPlan,
      },
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

/**
 * GET USER SUBSCRIPTION ROUTE
 *
 * Retrieves detailed subscription information for the authenticated user.
 * Provides comprehensive subscription data including pricing and billing details.
 *
 * @route GET /api/users/subscription
 * @access Private (requires authentication)
 * @middleware auth
 * @returns {Object} Complete subscription details from database
 *
 * Response includes:
 * - Subscription status and plan information
 * - Billing cycle dates and pricing details
 * - Stripe subscription and customer IDs
 * - Cancellation status and period end dates
 *
 * Note: This route has inline controller logic that could be extracted
 * to a dedicated subscription controller for better separation of concerns.
 */
router.get('/subscription', async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.userId });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No subscription found',
      });
    }

    res.status(200).json({
      success: true,
      subscription,
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;