/**
 * USER CONTROLLER - User Profile Management
 *
 * This controller handles user profile operations for the SaaS application.
 * It provides endpoints for retrieving and updating user profile information.
 *
 * Key Features:
 * - User profile data retrieval
 * - Profile information updates
 * - Secure access control (authentication required)
 * - Data validation and sanitization
 *
 * Security Considerations:
 * - All endpoints require authentication
 * - Users can only access/modify their own profiles
 * - Input validation prevents malformed data
 * - Sensitive information properly filtered
 *
 * Profile Data Management:
 * - Basic information: name, email (read-only)
 * - Subscription data: status, current plan
 * - Account metadata: creation date, Stripe customer ID
 *
 * Integration Points:
 * - User model for data persistence
 * - Authentication middleware for access control
 * - Express framework for HTTP request/response handling
 */

const User = require('../models/User');
const Subscription = require('../models/Subscription');

/**
 * GET USER PROFILE ENDPOINT
 *
 * Retrieves comprehensive profile information for the authenticated user.
 * Includes basic profile data, subscription status, and account metadata.
 *
 * Profile Data Includes:
 * - Personal information (name, email)
 * - Subscription status and current plan
 * - Stripe customer ID for payment operations
 * - Account creation timestamp
 *
 * @route GET /api/users/profile
 * @access Private (requires authentication)
 * @returns {Object} User profile data excluding sensitive information
 *
 * Response Structure:
 * {
 *   success: true,
 *   user: {
 *     id: "user_id",
 *     firstName: "John",
 *     lastName: "Doe",
 *     email: "john@example.com",
 *     subscriptionStatus: "active",
 *     currentPlan: "pro",
 *     stripeCustomerId: "cus_xxx",
 *     createdAt: "2023-01-01T00:00:00.000Z"
 *   }
 * }
 *
 * Error Responses:
 * - 401: Not authenticated (handled by middleware)
 * - 404: User not found (shouldn't happen with valid token)
 * - 500: Server error during data retrieval
 */
exports.getUserProfile = async (req, res, next) => {
  try {
    // USER LOOKUP BY AUTHENTICATED ID
    // req.userId populated by authentication middleware
    const user = await User.findById(req.userId);

    // USER EXISTENCE VALIDATION
    // Shouldn't happen with valid JWT, but defensive programming
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // SUCCESS RESPONSE
    // Return comprehensive user profile data
    // Password automatically excluded by User model toJSON method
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
    next(error); // Pass to global error handler
  }
};

/**
 * UPDATE USER PROFILE ENDPOINT
 *
 * Updates modifiable user profile information.
 * Currently supports updating first name and last name.
 *
 * Update Restrictions:
 * - Email cannot be changed (security/uniqueness concerns)
 * - Password updates handled separately (auth controller)
 * - Subscription data managed through payment flows
 *
 * @route PUT /api/users/profile
 * @access Private (requires authentication)
 * @param {string} [req.body.firstName] - Updated first name
 * @param {string} [req.body.lastName] - Updated last name
 * @returns {Object} Updated user profile data
 *
 * Validation:
 * - Input validation handled by Mongoose schema
 * - Trim whitespace automatically applied
 * - Required field validation enforced
 *
 * Response Structure:
 * {
 *   success: true,
 *   user: {
 *     id: "user_id",
 *     firstName: "Updated Name",
 *     lastName: "Updated Last",
 *     email: "unchanged@example.com",
 *     subscriptionStatus: "active",
 *     currentPlan: "pro"
 *   }
 * }
 *
 * Error Responses:
 * - 400: Validation errors (empty fields, invalid data)
 * - 401: Not authenticated (handled by middleware)
 * - 500: Server error during update operation
 */
exports.updateUserProfile = async (req, res, next) => {
  try {
    const { firstName, lastName } = req.body;

    // USER PROFILE UPDATE
    // Find user and update specified fields
    // new: true returns updated document
    // runValidators: true ensures schema validation on update
    const user = await User.findByIdAndUpdate(
      req.userId, // Authenticated user's ID
      { firstName, lastName }, // Fields to update
      {
        new: true, // Return updated document
        runValidators: true // Validate input against schema
      }
    );

    // SUCCESS RESPONSE
    // Return updated user data (subset for security)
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
    next(error); // Pass to global error handler
  }
};
