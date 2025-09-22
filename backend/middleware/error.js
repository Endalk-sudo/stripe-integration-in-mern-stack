/**
 * GLOBAL ERROR HANDLING MIDDLEWARE
 *
 * Centralized error processing for the entire Express application.
 * Converts various error types into consistent, user-friendly API responses.
 *
 * Error Handling Strategy:
 * - Catches all errors that reach this middleware
 * - Identifies error types and provides appropriate responses
 * - Logs errors for debugging while hiding sensitive information from clients
 * - Ensures consistent error response format across the API
 *
 * Error Types Handled:
 * - Mongoose CastError: Invalid ObjectId in database queries
 * - Mongoose duplicate key (11000): Unique constraint violations
 * - Mongoose ValidationError: Schema validation failures
 * - JWT errors: Invalid or expired authentication tokens
 * - Generic errors: Fallback for unhandled error types
 *
 * Response Format:
 * {
 *   success: false,
 *   error: "Human-readable error message"
 * }
 *
 * Security Considerations:
 * - Never expose internal error details to clients
 * - Log full error information server-side for debugging
 * - Use generic messages for authentication errors
 * - Prevent information leakage about database structure
 *
 * @param {Error} err - Error object from previous middleware/route
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (not used in error middleware)
 */

/**
 * ERROR HANDLER FUNCTION
 *
 * Processes errors and sends appropriate HTTP responses.
 * This function is the last middleware in the chain and catches any unhandled errors.
 *
 * Error Processing Steps:
 * 1. Create a copy of the error to avoid mutation
 * 2. Identify the error type and set appropriate message/status
 * 3. Log the full error for server-side debugging
 * 4. Send sanitized error response to client
 *
 * @function errorHandler
 * @param {Error} err - The error that occurred
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // CREATE ERROR COPY
  // Avoid mutating the original error object
  let error = { ...err };
  error.message = err.message;

  // LOG ERROR FOR DEBUGGING
  // Full error details available in server logs
  console.error(err);

  // MONGOOSE CAST ERROR HANDLING
  // Occurs when invalid ObjectId is used in database queries
  // Example: User.findById('invalid-id')
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // MONGOOSE DUPLICATE KEY ERROR
  // Occurs when unique constraint is violated
  // Example: Creating user with existing email
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // MONGOOSE VALIDATION ERROR
  // Occurs when document fails schema validation
  // Collects all validation error messages
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT TOKEN ERRORS
  // Handle various JWT authentication failures
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // SEND ERROR RESPONSE
  // Use error status code or default to 500
  // Always return consistent JSON format
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error',
  });
};

module.exports = errorHandler;