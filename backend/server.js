/**
 * EXPRESS SERVER - Main Application Entry Point
 *
 * This file sets up and configures our Express.js server for the MERN SaaS application.
 * It handles HTTP requests, connects to MongoDB, and routes requests to appropriate handlers.
 *
 * Key Concepts in MERN Stack:
 * - Express.js: Web framework for Node.js, handles routing and middleware
 * - MongoDB: NoSQL database for storing user data and subscriptions
 * - React: Frontend framework (handled in separate frontend directory)
 * - Node.js: Runtime environment for server-side JavaScript
 *
 * Server Architecture:
 * - RESTful API design with /api prefix for all endpoints
 * - Middleware stack for CORS, body parsing, authentication, error handling
 * - Modular routing with separate files for auth, users, and payments
 * - Stripe webhook handling with raw body parsing (critical for signature verification)
 *
 * Security Considerations:
 * - CORS enabled for frontend communication
 * - Environment variables for sensitive configuration
 * - Error handling middleware to prevent information leakage
 * - Request logging for debugging and monitoring
 *
 * Stripe Integration Points:
 * - Webhook endpoint for real-time payment event processing
 * - Payment routes for checkout sessions and billing portal
 * - Database connection for storing user subscription data
 */

const express = require('express');
// DEPENDENCY IMPORTS
// Loading all required Node.js packages and local modules
// Express: Web framework, Mongoose: MongoDB ODM, CORS: Cross-origin requests
// dotenv: Environment variables, body-parser: Request body parsing
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const paymentRoutes = require('./routes/payments');

// EXPRESS APPLICATION INSTANCE
// Creating the main Express app object that will handle all HTTP requests
// This is the core of our web server
const app = express();
// DATABASE CONNECTION
// Establishing connection to MongoDB using Mongoose ODM
// This is crucial for the SaaS app to store user accounts and subscription data
// Connection happens asynchronously - app continues to load while connecting

// Connect to database
connectDB();
// MIDDLEWARE CONFIGURATION
// Setting up Express middleware stack to process incoming requests
// Order matters: middleware is executed in the order it's defined
// CORS first, then body parsing, then custom middleware
// STRIPE WEBHOOK ENDPOINT - CRITICAL FOR PAYMENT PROCESSING
// This route MUST be defined BEFORE bodyParser.json() to preserve raw request body
// Stripe webhooks require raw body for signature verification to prevent spoofing
// Without this, payment events won't be processed and subscriptions won't work
// express.raw() middleware ensures the body remains as Buffer for signature checking

// Middleware
app.use(cors());

// IMPORTANT: Define webhook route BEFORE bodyParser.json()
app.post('/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  require('./controllers/paymentController').handleWebhook
);
// BODY PARSING MIDDLEWARE
// Converting incoming request bodies into usable JavaScript objects
// JSON for API requests, URL-encoded for form submissions
// This enables req.body to contain parsed data in route handlers

// Now apply global body parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// REQUEST LOGGING MIDDLEWARE
// Logs all incoming HTTP requests for debugging and monitoring
// Shows timestamp, HTTP method, and path for each request
// Helps track API usage and troubleshoot issues in development

// Add request logging middleware
app.use((req, res, next) => {
// API ROUTE REGISTRATION
// Mounting route modules to specific API paths
// Each module handles a different domain: auth, users, payments
// Modular architecture keeps code organized and maintainable
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running!' });
// SERVER STARTUP
// Binds the Express app to a port and starts listening for HTTP requests
// Uses environment variable PORT or defaults to 5000 for development
// Logs confirmation message when server is successfully running
// This is the final step that makes the API accessible
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: error.stack } : {})
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});