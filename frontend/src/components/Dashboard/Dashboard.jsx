/**
 * DASHBOARD COMPONENT - Main Authenticated User Interface
 *
 * This component serves as the primary landing page for authenticated users in the SaaS application.
 * It demonstrates key React patterns including data fetching, conditional rendering, error handling,
 * and component composition for different user subscription states.
 *
 * Key Features:
 * - Personalized welcome message using user data
 * - Dynamic content based on subscription status
 * - Subscription data fetching with proper error handling
 * - Loading states during data retrieval
 * - Integration with payment components for subscription management
 *
 * User Experience Flow:
 * 1. Component loads and fetches user's subscription data
 * 2. Shows loading state while data is being retrieved
 * 3. Displays personalized welcome message
 * 4. Conditionally renders appropriate content:
 *    - Active subscribers: UserSubscription component with details
 *    - Non-subscribers: SubscriptionPlans component for sign-up
 * 5. Handles errors gracefully with user-friendly messages
 *
 * React Patterns Demonstrated:
 * - useState for local component state management
 * - useEffect for data fetching on component mount
 * - Conditional rendering based on data availability
 * - Error boundaries and graceful error handling
 * - Component composition with child components
 * - Custom hooks integration (useAuth)
 *
 * Data Fetching Strategy:
 * - Fetches subscription data on component mount
 * - Handles 404 errors gracefully (expected for new users)
 * - Provides loading feedback during API calls
 * - Caches data in component state for re-renders
 *
 * Business Logic:
 * - Subscription status determines UI presentation
 * - Active subscriptions show management interface
 * - Inactive subscriptions show upgrade options
 * - Error states provide clear user guidance
 *
 * Integration Points:
 * - AuthContext: Access to current user data
 * - API service: Subscription data fetching
 * - UserSubscription: Active subscription management
 * - SubscriptionPlans: New subscription sign-up
 *
 * Performance Considerations:
 * - Data fetching only occurs when user is available
 * - Loading states prevent layout shifts
 * - Error handling prevents application crashes
 * - Conditional rendering optimizes component tree
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import SubscriptionPlans from '../Payments/SubscriptionPlans';
import UserSubscription from '../Payments/UserSubscription';

/**
 * DASHBOARD COMPONENT FUNCTION
 *
 * Main dashboard component that adapts its content based on user's subscription status.
 * Fetches subscription data and renders appropriate interface for user management.
 *
 * @returns {JSX.Element} Dashboard with personalized content
 */
const Dashboard = () => {
  // AUTHENTICATION CONTEXT
  // Access current user data for personalization and API calls
  const { user } = useAuth();

  // SUBSCRIPTION STATE MANAGEMENT
  // Store fetched subscription data and UI states
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /**
   * SUBSCRIPTION DATA FETCHING EFFECT
   *
   * Fetches user's subscription information when component mounts.
   * Handles different response scenarios and updates component state accordingly.
   *
   * Data Fetching Process:
   * 1. Check if user is available (authentication required)
   * 2. Make API call to fetch subscription data
   * 3. Handle successful response - store subscription data
   * 4. Handle 404 errors gracefully (expected for new users)
   * 5. Handle other errors with user-friendly messages
   * 6. Always clear loading state
   *
   * Error Handling Strategy:
   * - 404: Normal case for users without subscriptions
   * - Other errors: Display to user and log for debugging
   * - Network errors: Graceful degradation with error messages
   */
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        // FETCH SUBSCRIPTION DATA
        // API call to get user's current subscription status
        const res = await api.get('/users/subscription');

        if (res.data.success) {
          // SUCCESSFUL RESPONSE
          // Store subscription data for conditional rendering
          setSubscription(res.data.subscription);
        }
      } catch (error) {
        // ERROR HANDLING
        // 404 is expected for users without subscriptions
        if (error.response?.status === 404) {
          console.log('No subscription found - this is expected for new users');
          // No error message needed - this is normal state
        } else {
          // OTHER ERRORS
          // Log for debugging and show user-friendly message
          console.error('Error fetching subscription:', error);
          setError('Error loading subscription details');
        }
      } finally {
        // ALWAYS CLEAR LOADING STATE
        // Ensures UI updates regardless of outcome
        setLoading(false);
      }
    };

    // CONDITIONAL FETCHING
    // Only fetch data if user is authenticated
    if (user) {
      fetchSubscription();
    }
  }, [user]); // Re-run if user changes (though unlikely)

  // LOADING STATE RENDERING
  // Show loading indicator while fetching subscription data
  // Prevents layout shifts and provides user feedback
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // MAIN DASHBOARD RENDERING
  return (
    <div className="dashboard">
      {/* PERSONALIZED WELCOME HEADER */}
      {/* Display user's first name for personalized experience */}
      <h1>Welcome, {user.firstName}!</h1>

      {/* ERROR DISPLAY */}
      {/* Show error messages if subscription fetching failed */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* DASHBOARD CONTENT AREA */}
      {/* Dynamic content based on subscription status */}
      <div className="dashboard-content">
        {subscription && subscription.status === 'active' ? (
          // ACTIVE SUBSCRIPTION VIEW
          // Show subscription management interface for paying users
          <UserSubscription subscription={subscription} />
        ) : (
          // NO ACTIVE SUBSCRIPTION VIEW
          // Show subscription options for free users
          <div>
            <p>You don't have an active subscription yet.</p>
            {/* SUBSCRIPTION PLANS COMPONENT */}
            {/* Allow users to choose and purchase subscription plans */}
            <SubscriptionPlans />
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;