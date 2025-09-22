/**
 * AUTHENTICATION CONTEXT - Global Authentication State Management
 *
 * This context provides centralized authentication state management for the entire React application.
 * It handles user authentication, token management, and provides authentication methods to all components.
 *
 * Key Features:
 * - JWT token-based authentication
 * - Persistent login state (localStorage)
 * - Automatic token attachment to API requests
 * - User data caching and state management
 * - Login, register, and logout functionality
 *
 * React Context Pattern:
 * - Context: Shares authentication state across component tree
 * - Provider: Wraps app to provide authentication context
 * - Consumer: Components access auth state via useAuth hook
 *
 * State Management with useReducer:
 * - Predictable state updates through actions
 * - Centralized state logic in reducer function
 * - Easy debugging and testing
 *
 * Authentication Flow:
 * 1. App loads → Check for stored token → Load user data
 * 2. User logs in → Store token → Set auth headers → Update state
 * 3. API calls → Include auth headers automatically
 * 4. User logs out → Clear token → Remove headers → Reset state
 *
 * Security Considerations:
 * - Tokens stored in localStorage (accessible to JavaScript)
 * - Automatic token cleanup on logout
 * - Axios interceptors for consistent auth headers
 * - Error handling for expired/invalid tokens
 *
 * Integration Points:
 * - API service: Automatic auth header management
 * - Components: Access auth state via useAuth hook
 * - Protected routes: Check authentication status
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';

/**
 * AUTH CONTEXT CREATION
 *
 * Creates a React Context for sharing authentication state.
 * This context will be provided by AuthProvider and consumed by useAuth hook.
 *
 * Context Value Structure:
 * {
 *   user: User object with profile data,
 *   token: JWT token string,
 *   isAuthenticated: Boolean authentication status,
 *   loading: Boolean loading state,
 *   login: Function to authenticate user,
 *   register: Function to create new account,
 *   logout: Function to end session
 * }
 */
const AuthContext = createContext();

/**
 * INITIAL STATE DEFINITION
 *
 * Defines the starting state for authentication.
 * Attempts to restore token from localStorage for persistent sessions.
 *
 * State Properties:
 * - user: Current user data (null when not authenticated)
 * - token: JWT token from localStorage or null
 * - isAuthenticated: Authentication status flag
 * - loading: Prevents rendering until auth check completes
 */
const initialState = {
  user: null,
  token: localStorage.getItem('token'), // Restore token from storage
  isAuthenticated: false,
  loading: true, // Start with loading to check authentication
};

/**
 * AUTH REDUCER - State Update Logic
 *
 * Pure function that handles all authentication state changes.
 * Uses action pattern for predictable, testable state updates.
 *
 * Supported Actions:
 * - USER_LOADED: User data fetched successfully
 * - LOGIN_SUCCESS/REGISTER_SUCCESS: Authentication successful
 * - AUTH_ERROR/LOGIN_FAIL/REGISTER_FAIL/LOGOUT: Authentication failed/cleared
 *
 * Reducer Benefits:
 * - Centralized state logic
 * - Predictable state transitions
 * - Easy to test and debug
 * - Immutable state updates
 *
 * @param {Object} state - Current authentication state
 * @param {Object} action - Action with type and payload
 * @returns {Object} New state object
 */
const authReducer = (state, action) => {
  switch (action.type) {
    case 'USER_LOADED':
      // User data successfully loaded from API
      return {
        ...state,
        user: action.payload, // User profile data
        isAuthenticated: true,
        loading: false,
      };

    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      // Authentication successful - store token and update state
      localStorage.setItem('token', action.payload.token);
      // Configure axios to include auth header in all requests
      api.defaults.headers.common['Authorization'] = `Bearer ${action.payload.token}`;
      return {
        ...state,
        ...action.payload, // Contains token and user data
        isAuthenticated: true,
        loading: false,
      };

    case 'AUTH_ERROR':
    case 'LOGIN_FAIL':
    case 'REGISTER_FAIL':
    case 'LOGOUT':
      // Clear authentication data and reset to initial state
      localStorage.removeItem('token');
      // Remove auth header from axios defaults
      delete api.defaults.headers.common['Authorization'];
      return {
        ...state,
        token: null,
        isAuthenticated: false,
        loading: false,
        user: null,
      };

    default:
      return state; // No state change for unknown actions
  }
};

/**
 * AUTH PROVIDER COMPONENT
 *
 * React component that provides authentication context to the entire application.
 * Manages authentication state and exposes authentication methods.
 *
 * Provider Responsibilities:
 * - Initialize authentication state
 * - Load user data on app startup
 * - Provide authentication methods (login, register, logout)
 * - Handle authentication errors and edge cases
 *
 * Component Lifecycle:
 * 1. Mount: Check for stored token and load user data
 * 2. Provide: Make auth state available to all child components
 * 3. Update: Handle login/register/logout actions
 *
 * @param {ReactNode} children - Child components that need auth context
 * @returns {JSX.Element} Context provider wrapping children
 */
export const AuthProvider = ({ children }) => {
  // Initialize state management with reducer
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * USER LOADING EFFECT
   *
   * Runs once on component mount to check for existing authentication.
   * Attempts to restore user session from stored JWT token.
   *
   * Authentication Check Process:
   * 1. Get token from localStorage
   * 2. If no token, dispatch auth error
   * 3. If token exists, set axios auth header
   * 4. Call /auth/me endpoint to get user data
   * 5. Dispatch user loaded action or auth error
   *
   * This ensures authenticated users don't need to re-login on page refresh.
   */
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          // No stored token - user not authenticated
          dispatch({ type: 'AUTH_ERROR' });
          return;
        }

        // Configure axios with stored token
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Fetch current user data from API
        const res = await api.get('/auth/me');
        dispatch({
          type: 'USER_LOADED',
          payload: res.data.user,
        });
      } catch (error) {
        console.error('Error loading user:', error);
        // Token invalid or API error - clear authentication
        dispatch({ type: 'AUTH_ERROR' });
      }
    };

    loadUser();
  }, []); // Empty dependency array - run once on mount

  /**
   * LOGIN FUNCTION
   *
   * Authenticates user with email and password.
   * Updates authentication state and stores token on success.
   *
   * Login Process:
   * 1. Send login request to /auth/login
   * 2. On success: Dispatch login success, return success
   * 3. On failure: Dispatch login fail, return error message
   *
   * @param {Object} formData - Login credentials {email, password}
   * @returns {Promise<Object>} Result with success status and optional error message
   */
  const login = async (formData) => {
    try {
      const res = await api.post('/auth/login', formData);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data, // Contains token and user data
      });
      return { success: true };
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAIL',
      });
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  /**
   * REGISTER FUNCTION
   *
   * Creates a new user account and automatically logs them in.
   * Handles Stripe customer creation in the background.
   *
   * Registration Process:
   * 1. Send registration request to /auth/register
   * 2. On success: Dispatch register success, return success
   * 3. On failure: Dispatch register fail, return error message
   *
   * @param {Object} formData - Registration data {firstName, lastName, email, password}
   * @returns {Promise<Object>} Result with success status and optional error message
   */
  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: res.data, // Contains token and user data
      });
      return { success: true };
    } catch (error) {
      dispatch({
        type: 'REGISTER_FAIL',
      });
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  /**
   * LOGOUT FUNCTION
   *
   * Ends the current user session and clears all authentication data.
   * Removes stored tokens and resets application state.
   *
   * Logout Process:
   * 1. Dispatch logout action (clears state and localStorage)
   * 2. Auth state resets to initial values
   * 3. User redirected to login page by route protection
   */
  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  // PROVIDE AUTHENTICATION CONTEXT
  // Make authentication state and methods available to all child components
  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * USE AUTH CUSTOM HOOK
 *
 * Custom hook for consuming authentication context.
 * Provides type-safe access to authentication state and methods.
 *
 * Hook Usage:
 * const { user, isAuthenticated, login, logout } = useAuth();
 *
 * Error Handling:
 * Throws error if used outside of AuthProvider (development safety check)
 *
 * @returns {Object} Authentication context value
 * @throws {Error} If used outside AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};