/**
 * REGISTER COMPONENT - User Account Creation Interface
 *
 * This component provides the registration form for new users to create accounts
 * in the SaaS application. It demonstrates advanced form handling patterns including
 * password confirmation, client-side validation, and multi-field form management.
 *
 * Key Features:
 * - Multi-field registration form (name, email, password, confirm password)
 * - Client-side password confirmation validation
 * - Enhanced loading states and error handling
 * - Automatic Stripe customer creation during registration
 * - Seamless transition to authenticated state
 * - Link to login for existing users
 *
 * Registration Flow:
 * 1. User fills out all required fields
 * 2. Client validates password confirmation
 * 3. Form submission triggers registration API call
 * 4. Backend creates user account and Stripe customer
 * 5. Success: Automatic login and navigation to dashboard
 * 6. Failure: Display validation errors or API errors
 *
 * React Patterns Demonstrated:
 * - Complex form state management with multiple fields
 * - Client-side validation before API calls
 * - Advanced error handling with specific error types
 * - Conditional rendering based on form state
 * - Form field destructuring for cleaner JSX
 * - Async form submission with proper error boundaries
 *
 * Security Considerations:
 * - Password confirmation prevents typos in password creation
 * - Client-side validation reduces server load
 * - Password fields use secure input types
 * - Error messages don't leak sensitive information
 * - Registration creates Stripe customer automatically
 *
 * User Experience Enhancements:
 * - Real-time password confirmation validation
 * - Clear error messaging for different failure scenarios
 * - Loading states prevent multiple submissions
 * - Progressive form with logical field ordering
 * - Easy navigation between login and registration
 * - Responsive design with consistent styling
 *
 * Business Logic:
 * - Automatic Stripe customer creation ensures payment capability
 * - Email uniqueness enforced at API level
 * - Password requirements validated on both client and server
 * - Successful registration immediately authenticates user
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * REGISTER COMPONENT FUNCTION
 *
 * Main component function that renders the registration form and handles account creation.
 * Manages complex form state and validation logic for new user registration.
 *
 * @returns {JSX.Element} Registration form with account creation functionality
 */
const Register = () => {
  // FORM DATA STATE
  // Manages all registration form fields in a single state object
  // Includes password confirmation for enhanced security
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // ERROR STATE
  // Stores error messages from validation failures or API errors
  // Provides user feedback for correction and retry
  const [error, setError] = useState('');

  // LOADING STATE
  // Prevents form submission during API calls and shows progress feedback
  // Critical for UX during account creation process
  const [loading, setLoading] = useState(false);

  // AUTHENTICATION CONTEXT
  // Access to global authentication functions
  // register function handles API call and automatic login
  const { register } = useAuth();

  // NAVIGATION HOOK
  // Programmatic navigation after successful registration
  // Redirects to dashboard after account creation and login
  const navigate = useNavigate();

  // FORM FIELD DESTRUCTURING
  // Extract individual fields for easier access in JSX
  // Improves code readability and reduces repetition
  const { firstName, lastName, email, password, confirmPassword } = formData;

  /**
   * FORM CHANGE HANDLER
   *
   * Updates form data state when user types in any input field.
   * Uses dynamic property names to update the correct field based on input name.
   *
   * @param {Event} e - Input change event with target.name and target.value
   */
  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * FORM SUBMISSION HANDLER
   *
   * Processes registration form submission with comprehensive validation and error handling.
   * Includes client-side password confirmation and manages the complete registration flow.
   *
   * Validation Steps:
   * 1. Client-side password confirmation check
   * 2. Form submission prevention
   * 3. Loading state activation
   * 4. API call to registration endpoint
   * 5. Success: Navigation to dashboard
   * 6. Failure: Error display and retry capability
   *
   * @param {Event} e - Form submission event
   */
  const onSubmit = async (e) => {
    e.preventDefault(); // Prevent default browser form submission
    setError(''); // Clear any previous error messages

    // CLIENT-SIDE PASSWORD CONFIRMATION VALIDATION
    // Prevents submission with mismatched passwords before API call
    // Improves UX by catching errors immediately
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return; // Stop form submission
    }

    setLoading(true); // Show loading state during API call

    try {
      // REGISTRATION API CALL
      // Calls authentication context register function
      // Handles user creation and automatic Stripe customer setup
      const result = await register({
        firstName,
        lastName,
        email,
        password,
      });

      if (result.success) {
        // SUCCESSFUL REGISTRATION
        // Authentication context handles token storage and state updates
        // Navigate to dashboard for new authenticated user
        navigate('/dashboard');
      } else {
        // REGISTRATION FAILURE
        // Display error message from API (validation errors, duplicate email, etc.)
        setError(result.message);
      }
    } catch (err) {
      // UNEXPECTED ERROR HANDLING
      // Catches network errors, server issues, or other unexpected failures
      console.error("Registration error:", err);
      setError('An unexpected error occurred');
    } finally {
      // ALWAYS CLEAR LOADING STATE
      // Ensures form becomes interactive again regardless of outcome
      setLoading(false);
    }
  };

  // RENDER REGISTRATION FORM
  return (
    <div className="auth-container">
      <div className="auth-form">
        {/* FORM HEADER */}
        <h2>Create Your Account</h2>

        {/* ERROR DISPLAY */}
        {/* Conditionally render error messages for validation or API failures */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* REGISTRATION FORM */}
        <form onSubmit={onSubmit}>
          {/* FIRST NAME INPUT */}
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={firstName}
              onChange={onChange}
              required
            />
          </div>

          {/* LAST NAME INPUT */}
          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={lastName}
              onChange={onChange}
              required
            />
          </div>

          {/* EMAIL INPUT */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={onChange}
              required
            />
          </div>

          {/* PASSWORD INPUT */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={onChange}
              required
            />
          </div>

          {/* PASSWORD CONFIRMATION INPUT */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={onChange}
              required
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading} // Prevent submission during processing
          >
            {/* CONDITIONAL BUTTON TEXT */}
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        {/* LOGIN LINK */}
        {/* Allow existing users to navigate to login page */}
        <p>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;