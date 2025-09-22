/**
 * AUTHENTICATION ROUTES - User Authentication API Endpoints
 *
 * Defines all authentication-related API routes for the SaaS application.
 * Handles user registration, login, and profile retrieval with proper validation.
 *
 * Route Structure:
 * - POST /register: Create new user account
 * - POST /login: Authenticate existing user
 * - GET /me: Get current authenticated user profile
 *
 * Security Features:
 * - Input validation using express-validator
 * - Password requirements enforcement
 * - Email format validation
 * - Authentication middleware for protected routes
 *
 * Validation Rules:
 * - Names: Required, minimum 2 characters
 * - Email: Valid email format required
 * - Password: Minimum 6 characters for registration
 *
 * Integration Points:
 * - authController: Business logic for authentication
 * - auth middleware: JWT token verification
 * - express-validator: Request validation
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

/**
 * USER REGISTRATION ROUTE
 *
 * Creates a new user account with comprehensive input validation.
 * Automatically creates Stripe customer for future payments.
 *
 * Validation Chain:
 * - firstName: Required, min 2 chars
 * - lastName: Required, min 2 chars
 * - email: Valid email format
 * - password: Min 6 characters
 *
 * @route POST /api/auth/register
 * @access Public
 * @middleware express-validator for input sanitization
 * @controller authController.register
 */
router.post('/register', [
  body('firstName')
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
  body('email')
    .isEmail()
    .withMessage('Please include a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
], authController.register);

/**
 * USER LOGIN ROUTE
 *
 * Authenticates user credentials and returns JWT token.
 * Validates email format and password presence.
 *
 * @route POST /api/auth/login
 * @access Public
 * @middleware express-validator for input validation
 * @controller authController.login
 */
router.post('/login', [
  body('email')
    .isEmail()
    .withMessage('Please include a valid email'),
  body('password')
    .exists()
    .withMessage('Password is required'),
], authController.login);

/**
 * GET CURRENT USER ROUTE
 *
 * Retrieves profile information for the authenticated user.
 * Requires valid JWT token in Authorization header.
 *
 * @route GET /api/auth/me
 * @access Private (requires authentication)
 * @middleware auth (JWT verification)
 * @controller authController.getMe
 */
router.get('/me', auth, authController.getMe);

module.exports = router;