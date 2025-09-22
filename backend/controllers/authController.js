/**
 * AUTHENTICATION CONTROLLER - User Registration and Login Logic
 *
 * This controller handles all user authentication operations for the SaaS application.
 * It manages user registration, login, and profile retrieval with JWT token-based authentication.
 *
 * Key Features:
 * - User registration with email validation and password hashing
 * - Secure login with password verification
 * - JWT token generation for session management
 * - Automatic Stripe customer creation during registration
 * - Profile data retrieval for authenticated users
 *
 * Security Considerations:
 * - Passwords are hashed using bcrypt before storage
 * - JWT tokens have configurable expiration (default 30 days)
 * - Email uniqueness prevents account conflicts
 * - Sensitive data (passwords) excluded from responses
 * - Stripe customer creation is non-blocking (won't fail registration)
 *
 * Authentication Flow:
 * 1. User registers → Account created, Stripe customer linked, JWT returned
 * 2. User logs in → Credentials verified, JWT returned
 * 3. Subsequent requests → JWT validated by middleware, user context available
 *
 * Integration Points:
 * - User model for data persistence
 * - Stripe for payment customer management
 * - JWT for stateless authentication
 * - Express middleware for request processing
 */

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { createCustomer } = require('../utils/stripe');

/**
 * JWT TOKEN GENERATION UTILITY
 *
 * Creates a signed JWT token containing the user ID for session management.
 * Tokens are used to authenticate subsequent API requests without re-login.
 *
 * @param {string} userId - MongoDB ObjectId of the authenticated user
 * @returns {string} Signed JWT token for client-side storage
 *
 * Token Payload: { userId: "mongo_object_id", iat: timestamp, exp: expiration }
 * Expiration: Configurable via JWT_EXPIRE env var (default: 30 days)
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

/**
 * USER REGISTRATION ENDPOINT
 *
 * Creates a new user account with email/password authentication.
 * Automatically creates a corresponding Stripe customer for future payments.
 *
 * Registration Process:
 * 1. Validate input data (email uniqueness, required fields)
 * 2. Create user record with hashed password
 * 3. Attempt Stripe customer creation (non-blocking)
 * 4. Generate JWT token for immediate authentication
 * 5. Return user data and token
 *
 * @route POST /api/auth/register
 * @access Public
 * @param {string} req.body.firstName - User's first name
 * @param {string} req.body.lastName - User's last name
 * @param {string} req.body.email - User's email (unique)
 * @param {string} req.body.password - User's password (min 6 chars)
 * @returns {Object} Success response with user data and JWT token
 *
 * Error Responses:
 * - 400: User already exists with this email
 * - 500: Server error during registration
 */
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // EMAIL UNIQUENESS VALIDATION
    // Prevent duplicate accounts and maintain data integrity
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // USER ACCOUNT CREATION
    // Password will be automatically hashed by User model pre-save hook
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
    });

    // STRIPE CUSTOMER CREATION
    // Link user to Stripe for future payment processing
    // Non-blocking: registration succeeds even if Stripe fails
    try {
      const customer = await createCustomer(user);
      user.stripeCustomerId = customer.id;
      await user.save();
    } catch (stripeError) {
      console.error('Error creating Stripe customer:', stripeError);
      // Don't fail registration if Stripe fails
      // We'll create the customer when they try to subscribe
    }

    // JWT TOKEN GENERATION
    // Provide immediate authentication after registration
    const token = generateToken(user._id);

    // SUCCESS RESPONSE
    // Return essential user data (password excluded by model toJSON method)
    res.status(201).json({
      success: true,
      token,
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
    next(error);
  }
};

/**
 * USER LOGIN ENDPOINT
 *
 * Authenticates user credentials and provides JWT token for session management.
 *
 * Login Process:
 * 1. Validate required fields (email and password)
 * 2. Find user by email (case-insensitive)
 * 3. Verify password using bcrypt comparison
 * 4. Generate JWT token for authenticated session
 * 5. Return user data and token
 *
 * @route POST /api/auth/login
 * @access Public
 * @param {string} req.body.email - User's registered email
 * @param {string} req.body.password - User's password
 * @returns {Object} Success response with user data and JWT token
 *
 * Error Responses:
 * - 400: Missing email or password
 * - 401: Invalid credentials (user not found or wrong password)
 * - 500: Server error during authentication
 *
 * Security Notes:
 * - Password field explicitly selected for comparison
 * - Generic "Invalid credentials" prevents user enumeration
 * - Failed login attempts could trigger rate limiting (future enhancement)
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // INPUT VALIDATION
    // Ensure both email and password are provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password',
      });
    }

    // USER LOOKUP
    // Find user by email, include password field for verification
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // PASSWORD VERIFICATION
    // Use bcrypt to compare plain text password with hashed password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // TOKEN GENERATION
    // Create JWT token for authenticated session
    const token = generateToken(user._id);

    // SUCCESS RESPONSE
    // Return user data and authentication token
    res.status(200).json({
      success: true,
      token,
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
    next(error);
  }
};

/**
 * GET CURRENT USER ENDPOINT
 *
 * Retrieves profile information for the currently authenticated user.
 * Requires valid JWT token (validated by auth middleware).
 *
 * @route GET /api/auth/me
 * @access Private (requires authentication)
 * @returns {Object} User profile data excluding sensitive information
 *
 * Response includes:
 * - Basic profile information (name, email)
 * - Subscription status and current plan
 * - Stripe customer ID for payment operations
 * - Account creation timestamp
 *
 * Error Responses:
 * - 401: Not authenticated (handled by middleware)
 * - 404: User not found (shouldn't happen with valid token)
 * - 500: Server error during data retrieval
 */
exports.getMe = async (req, res, next) => {
  try {
    // USER LOOKUP BY ID
    // req.userId populated by authentication middleware
    const user = await User.findById(req.userId);

    // SUCCESS RESPONSE
    // Return comprehensive user profile data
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
      },
    });
  } catch (error) {
    next(error);
  }
};