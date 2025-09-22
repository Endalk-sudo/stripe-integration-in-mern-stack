/**
 * API SERVICE - Axios Configuration and HTTP Client
 *
 * This module configures and exports an Axios instance for making HTTP requests
 * to the backend API. It handles authentication, error processing, and provides
 * convenient methods for specific API operations.
 *
 * Key Features:
 * - Centralized Axios configuration with base URL
 * - Automatic JWT token attachment to requests
 * - Global error handling and token expiration management
 * - Environment-based API URL configuration
 * - Convenient wrapper functions for common operations
 *
 * Axios Configuration:
 * - Base URL: Configurable via environment variables
 * - Default headers: JSON content type
 * - Timeout: Default Axios timeout
 * - Interceptors: Request and response middleware
 *
 * Authentication Flow:
 * 1. Request interceptor checks for stored JWT token
 * 2. Token attached to Authorization header if available
 * 3. Request sent with authentication credentials
 * 4. Response interceptor handles 401 errors (token expiry)
 * 5. Invalid tokens trigger logout and redirect to login
 *
 * Error Handling:
 * - 401 Unauthorized: Clear token, redirect to login
 * - Other errors: Passed through for component-level handling
 * - Network errors: Logged and re-thrown
 *
 * Environment Configuration:
 * - VITE_APP_API_URL: Backend API base URL
 * - Falls back to localhost:5000/api for development
 *
 * Integration Points:
 * - AuthContext: Token management and logout triggers
 * - Components: Import api instance or specific functions
 * - Vite: Environment variable access via import.meta.env
 */

import axios from 'axios';

/**
 * AXIOS INSTANCE CONFIGURATION
 *
 * Creates a configured Axios instance with base settings.
 * This instance is used throughout the application for API calls.
 *
 * Configuration Options:
 * - baseURL: API endpoint root (environment-dependent)
 * - headers: Default headers for all requests
 * - timeout: Request timeout (uses Axios default)
 *
 * Environment Variable:
 * VITE_APP_API_URL - Full API base URL (e.g., https://api.example.com/api)
 * Falls back to localhost for development
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:5000/api',
});

/**
 * REQUEST INTERCEPTOR - Authentication Token Attachment
 *
 * Axios interceptor that runs before every API request.
 * Automatically attaches JWT token to requests if available.
 *
 * Interceptor Logic:
 * 1. Retrieve token from localStorage
 * 2. If token exists, add to Authorization header
 * 3. Return modified config for request execution
 *
 * Header Format: "Authorization: Bearer <jwt_token>"
 * This ensures all authenticated requests include credentials.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * RESPONSE INTERCEPTOR - Global Error Handling
 *
 * Axios interceptor that processes all API responses.
 * Handles authentication errors and provides centralized error management.
 *
 * Success Path:
 * - Returns response unchanged for successful requests
 *
 * Error Path:
 * - 401 Unauthorized: Token expired/invalid
 *   - Remove stored token
 *   - Redirect to login page
 *   - Prevent access to protected resources
 * - Other errors: Re-thrown for component-level handling
 *
 * Security Benefits:
 * - Automatic logout on token expiration
 * - Prevents API calls with invalid tokens
 * - Consistent error handling across the app
 */
api.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    if (error.response?.status === 401) {
      // Authentication failed - clear invalid token and redirect
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error); // Re-throw for component error handling
  }
);

/**
 * CREATE CHECKOUT SESSION API FUNCTION
 *
 * Wrapper function for creating Stripe checkout sessions.
 * Initiates the subscription payment flow.
 *
 * API Call: POST /api/payments/create-checkout-session
 *
 * @param {string} priceId - Stripe price ID for the subscription plan
 * @returns {Promise<Object>} Axios response with session data
 * @throws {Error} API error or network failure
 *
 * Response Structure:
 * {
 *   success: true,
 *   sessionId: "cs_test_..."
 * }
 *
 * Error Handling:
 * - Logs API errors for debugging
 * - Re-throws errors for component handling
 * - May trigger 401 redirect via interceptor
 */
export const createCheckoutSession = async (priceId) => {
  try {
    const response = await api.post('/payments/create-checkout-session', { priceId });
    return response;
  } catch (error) {
    console.error('API Error creating checkout session:', error);
    throw error;
  }
};

/**
 * CREATE BILLING PORTAL SESSION API FUNCTION
 *
 * Wrapper function for creating Stripe billing portal sessions.
 * Allows users to manage their subscriptions and billing.
 *
 * API Call: POST /api/payments/create-billing-portal-session
 *
 * @returns {Promise<Object>} Axios response with portal URL
 * @throws {Error} API error or network failure
 *
 * Response Structure:
 * {
 *   success: true,
 *   url: "https://billing.stripe.com/..."
 * }
 *
 * Error Handling:
 * - Logs API errors for debugging
 * - Re-throws errors for component handling
 * - May trigger 401 redirect via interceptor
 */
export const createBillingPortalSession = async () => {
  try {
    const response = await api.post('/payments/create-billing-portal-session');
    return response;
  } catch (error) {
    console.error('API Error creating billing portal session:', error);
    throw error;
  }
};
 
/**
 * DEFAULT EXPORT - Configured Axios Instance
 *
 * Exports the configured Axios instance for direct use.
 * Components can import this for custom API calls.
 *
 * Usage Examples:
 * import api from '../services/api';
 * const response = await api.get('/users/profile');
 * const result = await api.post('/auth/login', credentials);
 *
 * Benefits:
 * - Pre-configured with base URL and interceptors
 * - Automatic authentication header management
 * - Consistent error handling
 * - Centralized API configuration
 */
export default api;