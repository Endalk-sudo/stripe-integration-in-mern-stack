/**
 * APP COMPONENT - Main React Application Entry Point
 *
 * This is the root component of the React frontend for the MERN SaaS application.
 * It sets up the application structure, routing, and global state management.
 *
 * Key Features:
 * - React Router for client-side navigation
 * - Authentication-based route protection
 * - Global authentication context provider
 * - Responsive layout with navigation
 * - Payment flow integration (success/cancel pages)
 *
 * Application Architecture:
 * - Single Page Application (SPA) with client-side routing
 * - Protected routes for authenticated users only
 * - Public routes for unauthenticated users (login/register)
 * - Automatic redirects based on authentication status
 *
 * Route Structure:
 * Public Routes (unauthenticated users):
 * - /login: User login page
 * - /register: User registration page
 *
 * Protected Routes (authenticated users):
 * - /dashboard: Main application dashboard
 * - /payment-success: Post-payment success page
 * - /payment-canceled: Post-payment cancellation page
 *
 * Navigation Flow:
 * - Unauthenticated users → Login/Register → Dashboard
 * - Authenticated users accessing public routes → Redirect to Dashboard
 * - Root path (/) → Redirect to Dashboard
 *
 * Integration Points:
 * - AuthContext: Global authentication state management
 * - React Router: Client-side routing and navigation
 * - Component imports: All page components and shared UI
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import PaymentSuccess from './components/Payments/PaymentSuccess';
import PaymentCanceled from './components/Payments/PaymentCanceled';
import Navbar from './components/Common/Navbar';
import './App.css';

/**
 * PROTECTED ROUTE COMPONENT
 *
 * Higher-order component that restricts access to authenticated users only.
 * Redirects unauthenticated users to the login page.
 *
 * Authentication Flow:
 * 1. Check if authentication state is still loading
 * 2. If loading, show loading indicator
 * 3. If authenticated, render the protected component
 * 4. If not authenticated, redirect to login page
 *
 * @param {ReactNode} children - The component(s) to protect
 * @returns {ReactNode} Protected component or redirect
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // Show loading state while checking authentication
  if (loading) {
    return <div>Loading...</div>;
  }

  // Render protected content or redirect to login
  return isAuthenticated ? children : <Navigate to="/login" />;
};

/**
 * PUBLIC ROUTE COMPONENT
 *
 * Higher-order component for routes that should only be accessible to unauthenticated users.
 * Redirects authenticated users to the dashboard to prevent access to login/register pages.
 *
 * Use Case: Prevent authenticated users from accessing authentication pages
 *
 * @param {ReactNode} children - The component(s) to show for unauthenticated users
 * @returns {ReactNode} Public component or redirect to dashboard
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // Show loading state while checking authentication
  if (loading) {
    return <div>Loading...</div>;
  }

  // Render public content or redirect authenticated users to dashboard
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

/**
 * MAIN APP COMPONENT
 *
 * The root component that defines the entire application structure.
 * Wraps the app with necessary providers and sets up the routing system.
 *
 * Component Hierarchy:
 * App
 * ├── AuthProvider (global authentication state)
 *     ├── Router (client-side routing)
 *         ├── Navbar (global navigation)
 *         └── Routes (page routing)
 *             ├── Login/Register (public routes)
 *             ├── Dashboard (protected route)
 *             └── Payment pages (protected routes)
 *
 * @returns {JSX.Element} The complete React application
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          {/* GLOBAL NAVIGATION - Always visible */}
          <Navbar />

          {/* MAIN CONTENT AREA - Route-based content */}
          <main>
            <Routes>
              {/* PUBLIC ROUTES - For unauthenticated users */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />

              {/* PROTECTED ROUTES - Require authentication */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment-success"
                element={
                  <ProtectedRoute>
                    <PaymentSuccess />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment-canceled"
                element={
                  <ProtectedRoute>
                    <PaymentCanceled />
                  </ProtectedRoute>
                }
              />

              {/* ROOT REDIRECT - Default to dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;