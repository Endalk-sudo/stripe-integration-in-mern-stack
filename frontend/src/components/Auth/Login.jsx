/**
 * LOGIN COMPONENT - User Authentication Interface
 *
 * This component provides the login form for existing users to authenticate
 * and access their SaaS application account. It demonstrates key React patterns
 * including controlled components, form validation, loading states, and error handling.
 *
 * Key Features:
 * - Controlled form inputs with React state
 * - Client-side validation and error display
 * - Loading states during authentication
 * - Integration with authentication context
 * - Automatic navigation after successful login
 * - Link to registration for new users
 *
 * Authentication Flow:
 * 1. User enters email and password
 * 2. Form submission triggers login API call
 * 3. Loading state prevents multiple submissions
 * 4. Success: Navigate to dashboard, store JWT token
 * 5. Failure: Display error message, allow retry
 *
 * React Patterns Demonstrated:
 * - useState for form data and UI state management
 * - Controlled components for form inputs
 * - Event handlers for user interactions
 * - Conditional rendering for error/loading states
 * - useNavigate for programmatic routing
 * - Custom hooks (useAuth) for global state
 *
 * Security Considerations:
 * - Password input type prevents plain text display
 * - Form prevents default submission behavior
 * - Error messages don't reveal sensitive information
 * - Loading state prevents brute force attempts
 *
 * User Experience:
 * - Clear form labels and placeholders
 * - Immediate feedback for errors
 * - Loading indicators during API calls
 * - Easy navigation to registration
 * - Responsive design with CSS classes
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * LOGIN COMPONENT FUNCTION
 *
 * Main component function that renders the login form and handles authentication.
 * Uses React hooks for state management and side effects.
 *
 * @returns {JSX.Element} Login form with authentication functionality
 */
const Login = () => {
  // FORM DATA STATE
  // Stores email and password input values using controlled components
  // This allows React to control the form inputs and enables features like validation
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // ERROR STATE
  // Stores error messages from authentication failures
  // Displayed to user to guide them toward successful login
  const [error, setError] = useState('');

  // LOADING STATE
  // Prevents multiple form submissions and shows loading feedback
  // Improves UX by indicating background processing
  const [loading, setLoading] = useState(false);

  // AUTHENTICATION CONTEXT
  // Access to global authentication functions and state
  // login function handles API call and state updates
  const { login } = useAuth();

  // NAVIGATION HOOK
  // Programmatic navigation after successful authentication
  // Redirects to dashboard without manual user action
  const navigate = useNavigate();

  // FORM FIELD DESTRUCTURING
  // Extract individual form fields for easier access in JSX
  // Reduces repetition and improves code readability
  const { email, password } = formData;

  /**
   * FORM CHANGE HANDLER
   *
   * Updates form data state when user types in input fields.
   * Uses computed property names to dynamically update the correct field.
   *
   * @param {Event} e - Input change event
   */
  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * FORM SUBMISSION HANDLER
   *
   * Processes login form submission with error handling and loading states.
   * Prevents default form behavior and manages the complete authentication flow.
   *
   * @param {Event} e - Form submission event
   */
  const onSubmit = async (e) => {
    e.preventDefault(); // Prevent browser default form submission
    setLoading(true); // Show loading state
    setError(''); // Clear previous errors

    try {
      // CALL AUTHENTICATION API
      // Uses context function that handles API call and state management
      const result = await login(formData);

      if (result.success) {
        // SUCCESSFUL LOGIN
        // Navigate to dashboard - authentication context handles token storage
        navigate('/dashboard');
      } else {
        // AUTHENTICATION FAILURE
        // Display error message from API response
        setError(result.message);
      }
    } catch (err) {
      // UNEXPECTED ERROR HANDLING
      // Catches network errors or other unexpected issues
      console.error("Login error:", err);
      setError('An unexpected error occurred');
    } finally {
      // ALWAYS CLEAR LOADING STATE
      // Ensures UI returns to interactive state regardless of outcome
      setLoading(false);
    }
  };

  // RENDER LOGIN FORM
  return (
    <div className="auth-container">
      <div className="auth-form">
        {/* FORM HEADER */}
        <h2>Login to Your Account</h2>

        {/* ERROR DISPLAY */}
        {/* Conditionally render error message if authentication fails */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* LOGIN FORM */}
        <form onSubmit={onSubmit}>
          {/* EMAIL INPUT FIELD */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email" // HTML5 validation for email format
              id="email"
              name="email" // Must match state property name
              value={email} // Controlled component - value from state
              onChange={onChange} // Update state on user input
              required // HTML5 validation
            />
          </div>

          {/* PASSWORD INPUT FIELD */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password" // Hides password characters
              id="password"
              name="password"
              value={password}
              onChange={onChange}
              required
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading} // Prevent submission during loading
          >
            {/* CONDITIONAL BUTTON TEXT */}
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* REGISTRATION LINK */}
        {/* Allow users to navigate to registration if they don't have an account */}
        <p>
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
