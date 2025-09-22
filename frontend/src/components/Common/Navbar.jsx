/**
 * NAVIGATION BAR COMPONENT - Global Application Navigation
 *
 * This component provides the main navigation interface for the SaaS application.
 * It demonstrates conditional rendering based on authentication state and serves
 * as the primary navigation hub for users throughout the application.
 *
 * Key Features:
 * - Authentication-aware navigation menu
 * - Dynamic content based on user login status
 * - Personalized welcome message for authenticated users
 * - Logout functionality with proper state management
 * - Responsive navigation structure
 * - Brand identity and consistent styling
 *
 * Navigation Patterns:
 * - Unauthenticated users: Login/Register links
 * - Authenticated users: Dashboard access, personalized greeting, logout
 * - Consistent branding across all authentication states
 *
 * React Patterns Demonstrated:
 * - Conditional rendering with ternary operators
 * - Custom hooks for global state access (useAuth)
 * - Event handlers for user interactions
 * - Link components for client-side routing
 * - Optional chaining for safe property access
 *
 * User Experience Considerations:
 * - Clear visual distinction between auth states
 * - Personalized experience with user name display
 * - Easy access to primary application features
 * - Intuitive logout placement and functionality
 * - Consistent navigation across all pages
 *
 * Authentication Integration:
 * - Reads authentication state from global context
 * - Displays user information when available
 * - Provides logout functionality that clears session
 * - Updates automatically when auth state changes
 *
 * Design Principles:
 * - Minimal, clean navigation interface
 * - Clear call-to-actions for different user states
 * - Accessible navigation with proper semantic HTML
 * - Mobile-responsive design considerations
 * - Consistent with overall application branding
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * NAVBAR COMPONENT FUNCTION
 *
 * Main navigation component that adapts its content based on user authentication status.
 * Provides consistent navigation experience across the entire application.
 *
 * @returns {JSX.Element} Navigation bar with conditional content
 */
const Navbar = () => {
  // AUTHENTICATION CONTEXT ACCESS
  // Retrieve authentication state and user data from global context
  // This allows the navbar to react to login/logout state changes
  const { isAuthenticated, user, logout } = useAuth();

  /**
   * LOGOUT HANDLER
   *
   * Handles user logout by calling the authentication context logout function.
   * This clears tokens, resets state, and redirects to login page.
   *
   * Logout Process:
   * 1. Call context logout function
   * 2. Clear stored JWT token
   * 3. Reset authentication state
   * 4. Redirect to login page (handled by context)
   */
  const handleLogout = () => {
    logout();
  };

  // RENDER NAVIGATION BAR
  return (
    <nav className="navbar">
      {/* BRAND/LOGO SECTION */}
      {/* Always visible branding that links to home/dashboard */}
      <div className="navbar-brand">
        <Link to="/">SaaS App</Link>
      </div>

      {/* NAVIGATION MENU */}
      {/* Dynamic content based on authentication status */}
      <div className="navbar-menu">
        {isAuthenticated ? (
          // AUTHENTICATED USER NAVIGATION
          // Show personalized content and application features
          <div className="navbar-items">
            {/* PERSONALIZED WELCOME MESSAGE */}
            {/* Display user's first name for personalized experience */}
            <span>Welcome, {user?.firstName}</span>

            {/* DASHBOARD LINK */}
            {/* Primary navigation to main application area */}
            <Link to="/dashboard">Dashboard</Link>

            {/* LOGOUT BUTTON */}
            {/* Secure logout functionality with proper styling */}
            <button onClick={handleLogout} className="btn btn-link">
              Logout
            </button>
          </div>
        ) : (
          // UNAUTHENTICATED USER NAVIGATION
          // Show authentication options for new/prospective users
          <div className="navbar-items">
            {/* LOGIN LINK */}
            {/* Direct existing users to login page */}
            <Link to="/login">Login</Link>

            {/* REGISTER LINK */}
            {/* Encourage new user registration */}
            <Link to="/register">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;