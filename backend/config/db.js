/**
 * DATABASE CONFIGURATION - MongoDB Connection Module
 *
 * This file handles the connection to MongoDB database using Mongoose ODM.
 * Mongoose provides schema-based modeling for our application data.
 *
 * Why MongoDB for SaaS:
 * - Flexible document structure for user profiles and subscription data
 * - Horizontal scaling capabilities for growing user base
 * - Native JSON support matches well with JavaScript/Node.js
 * - Strong aggregation framework for analytics and reporting
 *
 * Connection Options:
 * - useNewUrlParser: Uses new MongoDB connection string parser
 * - useUnifiedTopology: Uses new server discovery and monitoring engine
 * - These are required for MongoDB Node.js driver v3.0+
 *
 * Environment Variables:
 * - MONGODB_URI: Full connection string (mongodb:// or mongodb+srv://)
 * - Should include username, password, host, database name
 *
 * Error Handling:
 * - Connection failures cause server to exit (process.exit(1))
 * - This prevents the app from running without database connectivity
 * - Critical for SaaS apps where data persistence is essential
 */

const mongoose = require('mongoose');

/**
 * ESTABLISH MONGODB CONNECTION
 *
 * Creates and manages the database connection for the entire application.
 * This function is called once during server startup in server.js.
 *
 * Connection Process:
 * 1. Attempts to connect using provided URI and options
 * 2. Waits for successful connection or timeout
 * 3. Logs connection details on success
 * 4. Exits process on failure (prevents running without DB)
 *
 * @async
 * @function connectDB
 * @returns {Promise<mongoose.Connection>} Mongoose connection object
 * @throws {Error} If connection fails, exits the process
 *
 * Usage: Called in server.js during application initialization
 */
const connectDB = async () => {
  try {
    // Establish connection with MongoDB Atlas or local MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true, // Required for MongoDB driver v3+
      useUnifiedTopology: true, // New connection monitoring engine
    });

    // Log successful connection with host information
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    // Log connection error and exit process
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1); // Exit with failure code - app cannot run without DB
  }
};

/**
 * MODULE EXPORT
 *
 * Exports the database connection function for use in server.js
 * This creates a clean separation of concerns in the application architecture
 */
module.exports = connectDB;