/**
 * USER MODEL - Core User Entity for SaaS Application
 *
 * This model defines the User schema for MongoDB using Mongoose ODM.
 * It represents registered users of the SaaS platform and includes authentication,
 * profile information, and Stripe subscription data.
 *
 * Key Features:
 * - User authentication with secure password hashing
 * - Email validation and uniqueness constraints
 * - Integration with Stripe for payment processing
 * - Subscription status tracking
 * - Automatic timestamps for audit trails
 *
 * Security Considerations:
 * - Passwords are hashed using bcrypt with salt rounds
 * - Password field is excluded from JSON serialization
 * - Email uniqueness prevents account conflicts
 * - Input validation prevents malformed data
 *
 * Stripe Integration:
 * - stripeCustomerId: Links user to Stripe customer record
 * - subscriptionStatus: Mirrors Stripe subscription states
 * - currentPlan: Tracks user's active subscription tier
 * - trialEndsAt: Manages trial period expiration
 *
 * Database Design:
 * - Uses MongoDB for flexible document structure
 * - Indexes on email for fast lookups
 * - Timestamps for creation and update tracking
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * USER SCHEMA DEFINITION
 *
 * Defines the structure and validation rules for user documents in MongoDB.
 * Each field includes type, validation, and default values where applicable.
 *
 * Schema Design Principles:
 * - Required fields prevent incomplete user records
 * - Validation ensures data quality and security
 * - Defaults provide sensible fallbacks
 * - Enums restrict values to valid options
 */
const userSchema = new mongoose.Schema({
  // BASIC USER INFORMATION
  // Personal details collected during registration
  firstName: {
    type: String,
    required: [true, 'First name is required'], // Validation message for API errors
    trim: true, // Removes whitespace from start/end
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
  },

  // AUTHENTICATION FIELDS
  // Email serves as username and must be unique across all users
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // Database-level uniqueness constraint
    lowercase: true, // Normalize to lowercase for consistency
    validate: {
      validator: function (v) {
        // Regex pattern for basic email validation
        return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: 'Please enter a valid email', // Custom error message
    },
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'], // Security minimum
  },

  // STRIPE PAYMENT INTEGRATION FIELDS
  // These fields link the user to Stripe's payment system
  stripeCustomerId: {
    type: String, // Stripe customer ID (cus_xxx)
    default: null, // Null until first payment attempt
  },

  // SUBSCRIPTION STATUS TRACKING
  // Mirrors Stripe subscription states for easy querying
  subscriptionStatus: {
    type: String,
    enum: ['active', 'past_due', 'canceled', 'inactive', 'trialing'], // Valid Stripe statuses
    default: 'inactive', // Default for new users
  },

  // CURRENT SUBSCRIPTION PLAN
  // Tracks which pricing tier the user is on
  currentPlan: {
    type: String,
    enum: ['basic', 'pro', 'enterprise', null], // Available plans + null for no plan
    default: null,
  },

  // TRIAL PERIOD MANAGEMENT
  // Tracks when free trial expires (if applicable)
  trialEndsAt: {
    type: Date, // JavaScript Date object
    default: null, // Null if no trial or trial expired
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt fields
});

/**
 * PASSWORD HASHING PRE-SAVE HOOK
 *
 * Automatically hashes passwords before saving to database.
 * This ensures passwords are never stored in plain text.
 *
 * Hook Execution:
 * - Runs before save() operation
 * - Only executes if password field was modified
 * - Uses bcrypt with 12 salt rounds for strong security
 * - Salt rounds make brute-force attacks computationally expensive
 *
 * Security Benefits:
 * - Passwords cannot be read even with database access
 * - Protects against rainbow table attacks via salt
 * - Industry standard for password storage
 */
userSchema.pre('save', async function (next) {
  // Skip hashing if password wasn't changed (performance optimization)
  if (!this.isModified('password')) return next();

  try {
    // Generate random salt (12 rounds = ~2^12 = 4096 iterations)
    const salt = await bcrypt.genSalt(12);
    // Hash password with salt using bcrypt algorithm
    this.password = await bcrypt.hash(this.password, salt);
    next(); // Continue with save operation
  } catch (error) {
    next(error); // Pass error to Mongoose error handling
  }
});

/**
 * PASSWORD COMPARISON METHOD
 *
 * Compares a plain text password with the hashed password in database.
 * Used during login authentication process.
 *
 * @param {string} candidatePassword - Plain text password from login form
 * @returns {Promise<boolean>} True if passwords match, false otherwise
 *
 * Security Notes:
 * - Uses constant-time comparison to prevent timing attacks
 * - Handles errors gracefully without exposing sensitive information
 * - Async operation to avoid blocking the event loop
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    // bcrypt.compare handles salt extraction and comparison
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    // Don't expose bcrypt errors - could leak information
    throw new Error('Password comparison failed');
  }
};

/**
 * JSON SERIALIZATION METHOD
 *
 * Removes sensitive fields when converting user object to JSON.
 * Prevents password leakage in API responses and logs.
 *
 * @returns {Object} User object without password field
 *
 * Usage:
 * - Automatic in Express.js JSON responses
 * - Manual when logging user objects
 * - Protects against accidental password exposure
 */
userSchema.methods.toJSON = function () {
  // Convert Mongoose document to plain JavaScript object
  const user = this.toObject();
  // Remove password field from output
  delete user.password;
  return user;
};

/**
 * MODEL EXPORT
 *
 * Creates and exports the User model for use throughout the application.
 * The model provides CRUD operations and query methods for user data.
 *
 * Model Capabilities:
 * - User.create(), User.find(), User.findById(), etc.
 * - Validation on save operations
 * - Automatic password hashing
 * - Custom instance methods
 */
module.exports = mongoose.model('User', userSchema);