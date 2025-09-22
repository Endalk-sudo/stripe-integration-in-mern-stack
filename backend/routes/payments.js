/**
 * PAYMENT ROUTES - Stripe Payment Processing API Endpoints
 *
 * Defines all payment-related API routes for the SaaS application.
 * Handles Stripe checkout sessions, billing portal access, and payment verification.
 *
 * Route Structure:
 * - POST /create-checkout-session: Initiate subscription payment
 * - POST /create-billing-portal-session: Access customer billing portal
 * - GET /verify-session: Confirm payment completion
 *
 * Security Features:
 * - All routes protected by authentication middleware
 * - Input validation for price IDs
 * - User authorization checks
 *
 * Integration Points:
 * - paymentController: Business logic for payment operations
 * - auth middleware: JWT token verification for all routes
 * - express-validator: Input validation for checkout sessions
 *
 * Critical Payment Flow:
 * 1. User selects plan → Frontend calls create-checkout-session
 * 2. Backend creates Stripe session → Returns session URL
 * 3. User completes payment on Stripe → Redirects with session_id
 * 4. Frontend verifies payment → Updates UI accordingly
 * 5. Webhooks synchronize subscription status in background
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');

/**
 * GLOBAL AUTHENTICATION MIDDLEWARE
 *
 * Applies authentication requirement to all payment routes.
 * All payment operations require a valid, authenticated user.
 */
router.use(auth);

/**
 * CREATE CHECKOUT SESSION ROUTE
 *
 * Initiates the subscription payment flow by creating a Stripe checkout session.
 * Generates a secure payment page where users can enter card details.
 *
 * @route POST /api/payments/create-checkout-session
 * @access Private (requires authentication)
 * @middleware auth, express-validator
 * @param {string} req.body.priceId - Stripe price ID for subscription plan
 * @returns {Object} Checkout session ID for frontend redirect
 * @controller paymentController.createCheckoutSession
 */
router.post('/create-checkout-session', [
  body('priceId').isString().notEmpty()
], paymentController.createCheckoutSession);

/**
 * CREATE BILLING PORTAL SESSION ROUTE
 *
 * Creates a session for Stripe's hosted customer portal.
 * Allows users to manage subscriptions, payment methods, and billing.
 *
 * @route POST /api/payments/create-billing-portal-session
 * @access Private (requires authentication)
 * @middleware auth
 * @returns {Object} Portal session URL for frontend redirect
 * @controller paymentController.createBillingPortalSession
 */
router.post('/create-billing-portal-session', paymentController.createBillingPortalSession);

/**
 * VERIFY CHECKOUT SESSION ROUTE
 *
 * Confirms payment completion after user returns from Stripe checkout.
 * Used by frontend to verify successful payments and update UI.
 *
 * @route GET /api/payments/verify-session
 * @access Private (requires authentication)
 * @middleware auth
 * @param {string} req.query.session_id - Stripe checkout session ID
 * @returns {Object} Payment verification status and details
 * @controller paymentController.verifySession
 */
router.get('/verify-session', paymentController.verifySession);

module.exports = router;