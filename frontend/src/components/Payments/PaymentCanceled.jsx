/**
 * PAYMENT CANCELED COMPONENT - Payment Cancellation Handling
 *
 * This component provides user feedback when payment is canceled during the Stripe Checkout process.
 * It demonstrates graceful error handling and user guidance for failed payment attempts.
 *
 * Key Features:
 * - Clear cancellation messaging
 * - Reassurance that no charges were made
 * - Support contact information for issues
 * - Easy navigation back to application
 * - Consistent styling with other payment status pages
 *
 * User Experience Flow:
 * 1. User cancels payment on Stripe Checkout
 * 2. Redirected to this cancellation page
 * 3. Clear messaging about cancellation status
 * 4. Options to retry or return to dashboard
 * 5. No confusion about billing status
 *
 * Business Logic:
 * - No charges made during cancellation
 * - User can retry payment at any time
 * - Support contact provided for technical issues
 * - Maintains trust by being transparent about billing
 *
 * React Patterns Demonstrated:
 * - Simple functional component structure
 * - Link component for client-side navigation
 * - Consistent CSS class naming conventions
 * - Minimal state management (no state needed)
 *
 * Integration Points:
 * - React Router: Navigation back to dashboard
 * - Stripe Checkout: Receives users after cancellation
 * - Application flow: Part of payment success/failure handling
 *
 * Design Principles:
 * - Clear, reassuring messaging
 * - Consistent with payment success page styling
 * - Minimal UI to reduce user frustration
 * - Clear call-to-action for next steps
 * - Accessible design with semantic HTML
 */

import React from 'react';
import { Link } from 'react-router-dom';

/**
 * PAYMENT CANCELED COMPONENT FUNCTION
 *
 * Displays cancellation confirmation and provides navigation options.
 * Simple component focused on user reassurance and clear next steps.
 *
 * @returns {JSX.Element} Payment cancellation status interface
 */
const PaymentCanceled = () => {
  return (
    <div className="payment-status">
      <div className="payment-status-card">
        {/* CANCELLATION HEADER */}
        {/* Clear indication of payment status */}
        <h2>Payment Canceled</h2>

        {/* CANCELLATION MESSAGING */}
        {/* Reassure user that no charges were made */}
        <p>Your payment was canceled. No charges were made.</p>

        {/* SUPPORT GUIDANCE */}
        {/* Provide help for users who encountered issues */}
        <p>If you encountered any issues, please try again or contact support.</p>

        {/* NAVIGATION ACTIONS */}
        {/* Provide clear path back to application */}
        <div className="payment-actions">
          <Link to="/dashboard" className="btn btn-primary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentCanceled;