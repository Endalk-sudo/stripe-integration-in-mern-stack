/**
 * AUTHENTICATION MIDDLEWARE - JWT Token Verification
 *
 * Protects routes by verifying JWT tokens and attaching user context to requests.
 * This middleware is essential for securing API endpoints that require authentication.
 *
 * How JWT Authentication Works:
 * 1. User logs in → Server generates signed JWT token
 * 2. Client stores token (localStorage/cookies)
 * 3. Client sends token in Authorization header for protected requests
 * 4. This middleware verifies token and attaches user to request
 * 5. Route handler has access to authenticated user via req.user
 *
 * Token Format: "Bearer <jwt_token>"
 * Header: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *
 * Security Features:
 * - Stateless authentication (no server-side sessions)
 * - Token expiration prevents indefinite access
 * - Cryptographic signature prevents tampering
 * - User existence verification on each request
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 *
 * Attaches to req object:
 * - req.user: Full user document (password excluded)
 * - req.userId: User's MongoDB ObjectId for easy access
 *
 * Error Responses:
 * - 401: No token provided or invalid/expired token
 * - 401: User no longer exists (token valid but user deleted)
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * AUTH MIDDLEWARE FUNCTION
 *
 * Core authentication logic that runs on every protected route.
 * Extracts, verifies, and decodes JWT tokens to authenticate users.
 *
 * Token Verification Process:
 * 1. Extract token from Authorization header
 * 2. Verify JWT signature and expiration
 * 3. Decode userId from token payload
 * 4. Fetch user from database (ensure they still exist)
 * 5. Attach user context to request object
 * 6. Call next() to continue to route handler
 *
 * @async
 * @function auth
 * @throws {Error} Passes authentication errors to error handler
 */
const auth = async (req, res, next) => {
  try {
    // EXTRACT TOKEN FROM AUTHORIZATION HEADER
    // Expected format: "Bearer <token>"
    // Split on space and take the second part
    const token = req.header('Authorization')?.replace('Bearer ', '');

    // TOKEN PRESENCE VALIDATION
    // Reject requests without authentication credentials
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // JWT VERIFICATION
    // Verifies signature and checks expiration
    // Throws error if token is invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // USER LOOKUP AND VALIDATION
    // Ensure user still exists (they may have been deleted)
    // Exclude password field for security
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    // ATTACH USER CONTEXT TO REQUEST
    // Makes authenticated user available to route handlers
    req.user = user;        // Full user object
    req.userId = user._id;  // Convenient ID access
    next(); // Continue to protected route handler
  } catch (error) {
    // ERROR HANDLING
    // Catches JWT verification errors and database issues
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;