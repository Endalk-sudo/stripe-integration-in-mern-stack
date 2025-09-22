/**
 * SUBSCRIPTION PLANS COMPONENT - SaaS Pricing and Payment Interface
 *
 * This component provides the subscription plan selection interface for the SaaS application.
 * It demonstrates advanced React patterns including dynamic plan configuration, payment processing,
 * loading states, error handling, and integration with Stripe Checkout.
 *
 * Key Features:
 * - Dynamic plan configuration with environment variables
 * - Visual plan comparison with feature lists
 * - Stripe Checkout integration for secure payments
 * - Loading states and error handling for payment flow
 * - Responsive pricing card layout
 * - Popular plan highlighting
 *
 * Business Logic:
 * - Plans defined as data structure for easy maintenance
 * - Price IDs from environment variables for security
 * - Feature comparison to help user decision-making
 * - Free trial messaging to reduce conversion friction
 *
 * Payment Flow:
 * 1. User selects plan and clicks "Subscribe Now"
 * 2. Component validates user authentication and plan data
 * 3. Creates checkout session via backend API
 * 4. Redirects to Stripe's hosted checkout page
 * 5. User completes payment on Stripe's secure servers
 * 6. Returns to success/cancel pages after payment
 *
 * React Patterns Demonstrated:
 * - Array mapping for dynamic content generation
 * - Conditional rendering for popular plan badges
 * - Event handlers with async/await for API calls
 * - Loading state management per plan (multiple buttons)
 * - Error state management with user-friendly messages
 * - Environment variable integration for configuration
 *
 * Security Considerations:
 * - Price IDs stored as environment variables
 * - No sensitive payment data handled in component
 * - Authentication required before payment initiation
 * - Error messages don't expose sensitive information
 *
 * User Experience:
 * - Clear pricing display with billing intervals
 * - Feature checklists for plan comparison
 * - Loading feedback during payment processing
 * - Error recovery with retry capability
 * - Popular plan highlighting for conversion optimization
 * - Free trial messaging to reduce purchase hesitation
 *
 * Configuration:
 * - Plans defined as JavaScript objects for flexibility
 * - Environment variables for Stripe price IDs
 * - CSS classes for styling and responsive design
 * - Feature arrays for dynamic content rendering
 *
 * Integration Points:
 * - API service: Checkout session creation
 * - Stripe service: Payment redirect handling
 * - Auth context: User authentication validation
 * - Environment: Price ID configuration
 */

import React, { useState } from 'react';
import { createCheckoutSession } from '../../services/api';
import { redirectToCheckout } from '../../services/stripe';
import { useAuth } from '../../context/AuthContext';

/**
 * SUBSCRIPTION PLANS COMPONENT FUNCTION
 *
 * Renders pricing plans and handles subscription payment initiation.
 * Manages the complete flow from plan selection to Stripe Checkout redirect.
 *
 * @returns {JSX.Element} Subscription plans interface
 */
const SubscriptionPlans = () => {
  // LOADING STATE MANAGEMENT
  // Track which plan is currently being processed to show loading on specific button
  const [loading, setLoading] = useState(null);

  // ERROR STATE
  // Store error messages from payment processing failures
  const [error, setError] = useState('');

  // AUTHENTICATION CONTEXT
  // Access current user data for payment processing
  const { user } = useAuth();

  // SUBSCRIPTION PLANS CONFIGURATION
  // Define available plans as data structure for easy maintenance and updates
  // Each plan includes pricing, features, and Stripe integration details
  const plans = [
    {
      id: 'basic', // Internal plan identifier
      name: 'Basic Plan', // Display name for users
      price: '$9.99', // Monthly price display
      priceId: import.meta.env.VITE_STRIPE_BASIC_PRICE_ID, // Stripe price ID from env
      features: [ // Feature list for plan comparison
        '10 projects',
        '5 team members',
        'Basic analytics',
        'Email support'
      ],
      popular: false, // Whether to highlight as most popular
    },
    {
      id: 'pro',
      name: 'Pro Plan',
      price: '$19.99',
      priceId: import.meta.env.VITE_STRIPE_PRO_PRICE_ID,
      features: [
        'Unlimited projects',
        '20 team members',
        'Advanced analytics',
        'Priority support',
        'API access'
      ],
      popular: true, // Highlight this plan as most popular
    },
    {
      id: 'enterprise',
      name: 'Enterprise Plan',
      price: '$49.99',
      priceId: import.meta.env.VITE_STRIPE_ENTERPRISE_PRICE_ID,
      features: [
        'Unlimited everything',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        '24/7 phone support'
      ],
      popular: false,
    },
  ];

  /**
   * SUBSCRIPTION HANDLER
   *
   * Processes subscription payment initiation for selected plan.
   * Handles the complete flow from validation to Stripe Checkout redirect.
   *
   * @param {string} priceId - Stripe price ID for the selected plan
   * @param {string} planName - Plan identifier for loading state management
   */
  const handleSubscribe = async (priceId, planName) => {
    // AUTHENTICATION VALIDATION
    // Ensure user is logged in before allowing subscription
    if (!user) {
      setError('Please log in to subscribe to a plan');
      return;
    }

    // PRICE ID VALIDATION
    // Ensure plan has valid Stripe price configuration
    if (!priceId) {
      setError('Price ID is missing. Please contact support.');
      return;
    }

    // LOADING STATE ACTIVATION
    // Set loading for specific plan to show processing feedback
    setLoading(planName);
    setError(''); // Clear any previous errors

    try {
      // CHECKOUT SESSION CREATION
      // Call backend API to create Stripe checkout session
      const response = await createCheckoutSession(priceId);

      // RESPONSE VALIDATION
      // Ensure API returned valid session data
      if (!response.data || !response.data.sessionId) {
        throw new Error('Invalid response from server');
      }

      // EXTRACT SESSION ID
      // Get session ID for Stripe redirect
      const { sessionId } = response.data;

      // STRIPE CHECKOUT REDIRECT
      // Redirect user to Stripe's secure payment page
      const result = await redirectToCheckout(sessionId);

      // REDIRECT ERROR HANDLING
      // Handle any errors from Stripe redirect process
      if (result.error) {
        throw new Error(result.error.message);
      }

      // SUCCESS: User redirected to Stripe Checkout
      // Component unmounts as user leaves for payment processing

    } catch (error) {
      // ERROR HANDLING
      // Log error for debugging and show user-friendly message
      console.error('Error in subscription process:', error);
      const errorMessage = error.response?.data?.message ||
                          error.message ||
                          'Error creating checkout session. Please try again.';
      setError(errorMessage);
    } finally {
      // LOADING STATE CLEARANCE
      // Always reset loading state regardless of outcome
      setLoading(null);
    }
  };

  // RENDER SUBSCRIPTION PLANS INTERFACE
  return (
    <div className="subscription-plans">
      {/* HEADER SECTION */}
      <h2>Choose Your Plan</h2>
      <p className="plans-subtitle">Select the plan that works best for your business</p>

      {/* ERROR DISPLAY */}
      {/* Show error messages if subscription processing fails */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* PLANS CONTAINER */}
      <div className="plans-container">
        {/* DYNAMIC PLAN RENDERING */}
        {/* Map over plans array to create pricing cards */}
        {plans.map(plan => (
          <div
            key={plan.id}
            className={`plan-card ${plan.popular ? 'popular' : ''}`}
          >
            {/* POPULAR PLAN BADGE */}
            {/* Conditionally show badge for highlighted plans */}
            {plan.popular && <div className="popular-badge">Most Popular</div>}

            {/* PLAN NAME */}
            <h3>{plan.name}</h3>

            {/* PRICE DISPLAY */}
            <div className="price">
              {plan.price}<span className="interval">/month</span>
            </div>

            {/* FEATURES LIST */}
            <ul className="features">
              {plan.features.map((feature, index) => (
                <li key={index}>
                  <span className="feature-check">✓</span> {feature}
                </li>
              ))}
            </ul>

            {/* SUBSCRIBE BUTTON */}
            <button
              onClick={() => handleSubscribe(plan.priceId, plan.id)}
              className={`subscribe-btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
              disabled={loading === plan.id} // Disable during processing
            >
              {/* CONDITIONAL BUTTON TEXT */}
              {loading === plan.id ? 'Processing...' : 'Subscribe Now'}
            </button>
          </div>
        ))}
      </div>

      {/* FOOTER INFORMATION */}
      <div className="plan-footer">
        <p>All plans include a 14-day free trial. No credit card required.</p>
      </div>
    </div>
  );
};

export default SubscriptionPlans;