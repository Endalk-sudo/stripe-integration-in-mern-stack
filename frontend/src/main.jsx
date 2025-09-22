/**
 * MAIN ENTRY POINT - React Application Bootstrap
 *
 * This file serves as the entry point for the React application.
 * It initializes the React app and mounts it to the DOM.
 *
 * React 18 Architecture:
 * - Uses the new createRoot API for concurrent features
 * - Enables automatic batching and improved performance
 * - Supports concurrent rendering and Suspense
 *
 * Rendering Process:
 * 1. Find the root DOM element (id="root")
 * 2. Create a React root container
 * 3. Render the App component wrapped in StrictMode
 *
 * StrictMode Benefits:
 * - Identifies potential problems in the application
 * - Warns about deprecated APIs and unsafe practices
 * - Helps catch bugs during development
 * - Does not affect production builds
 *
 * Vite Integration:
 * - This file is referenced in index.html
 * - Vite's development server serves this as the main entry point
 * - Hot Module Replacement (HMR) works through this file
 *
 * Browser Support:
 * - Modern browsers with ES6+ support
 * - Polyfills may be needed for older browsers (handled by Vite)
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * REACT ROOT CREATION
 *
 * Creates a React root container for the application.
 * The root element must exist in the HTML document (index.html).
 *
 * @param {HTMLElement} document.getElementById('root') - The DOM element to mount to
 * @returns {ReactDOM.Root} Root container for rendering
 */
const root = ReactDOM.createRoot(document.getElementById('root'));

/**
 * APPLICATION RENDERING
 *
 * Renders the main App component into the root container.
 * Wrapped in StrictMode for development-time checks and warnings.
 *
 * Render Tree:
 * React.StrictMode
 *   └── App (main application component)
 *
 * The rendering is asynchronous and may involve:
 * - Component tree construction
 * - State initialization
 * - Effect execution
 * - DOM updates
 */
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);