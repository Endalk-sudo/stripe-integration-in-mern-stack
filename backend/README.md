# SaaS Application with Stripe Integration - Backend

## 🚀 Overview

This is the **backend API** for a comprehensive Software-as-a-Service (SaaS) application built with the MERN stack and integrated with **Stripe** for payment processing. The backend is built with **Node.js** and **Express.js**, providing a robust REST API for user authentication, subscription management, and payment processing.

### 🎯 Learning Objectives

This backend codebase serves as a complete learning resource for:
- **API Development**: RESTful API design and implementation
- **Authentication**: JWT-based security and middleware
- **Database Design**: MongoDB schema design and relationships
- **Payment Integration**: Server-side Stripe payment processing
- **Middleware Architecture**: Express middleware patterns
- **Error Handling**: Comprehensive error management
- **Security Best Practices**: Input validation and secure coding

## 🏗️ Architecture

### Backend Stack
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web framework for API development
- **MongoDB** - NoSQL database for data persistence
- **Mongoose** - ODM for MongoDB with schema validation
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing for security
- **Stripe** - Payment processing and subscription management
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Key Components

#### Authentication System
- **JWT Authentication**: Stateless token-based auth
- **Password Security**: bcrypt hashing with salt rounds
- **Middleware Protection**: Route-level access control
- **User Registration**: Account creation with Stripe customer linking

#### Payment Integration
- **Stripe Webhooks**: Real-time payment event processing
- **Checkout Sessions**: Server-side payment session creation
- **Billing Portal**: Customer subscription management
- **Subscription Tracking**: Database synchronization with Stripe

#### Database Models
- **User Model**: Authentication and profile data
- **Subscription Model**: Payment and billing information
- **Schema Validation**: Data integrity and constraints

#### API Structure
- **RESTful Routes**: Organized endpoint structure
- **Middleware Stack**: Request processing pipeline
- **Error Handling**: Consistent error response format
- **Input Validation**: Request data sanitization

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js              # MongoDB connection configuration
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── paymentController.js # Stripe payment processing
│   └── userController.js  # User profile management
├── middleware/
│   ├── auth.js           # JWT authentication middleware
│   └── error.js          # Global error handling
├── models/
│   ├── User.js           # User schema and methods
│   └── Subscription.js   # Subscription schema
├── routes/
│   ├── auth.js           # Authentication endpoints
│   ├── payments.js       # Payment-related endpoints
│   └── users.js          # User management endpoints
├── utils/
│   └── stripe.js         # Stripe API wrapper functions
├── .env                 # Environment variables (gitignored)
├── package.json         # Dependencies and scripts
├── server.js           # Application entry point
└── README.md           # This documentation
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (local installation or cloud service like MongoDB Atlas)
- **Stripe Account** for payment processing

### Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the backend directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database
   MONGODB_URI=mongodb://localhost:27017/saas-app

   # JWT Authentication
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d

   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   STRIPE_BASIC_PRICE_ID=price_basic_plan_id
   STRIPE_PRO_PRICE_ID=price_pro_plan_id
   STRIPE_ENTERPRISE_PRICE_ID=price_enterprise_plan_id

   # Frontend URL (for CORS and redirects)
   CLIENT_URL=http://localhost:5173
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod

   # Or use MongoDB Atlas for cloud database
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:5000`

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | `5000` |
| `NODE_ENV` | Environment mode | No | `development` |
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/saas-app` |
| `JWT_SECRET` | JWT signing secret | Yes | `your_secret_key` |
| `JWT_EXPIRE` | JWT expiration time | No | `30d` |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes (prod) | `whsec_...` |
| `CLIENT_URL` | Frontend application URL | Yes | `http://localhost:5173` |

### Stripe Setup

1. **Create Stripe Account**: Sign up at [stripe.com](https://stripe.com)
2. **Get API Keys**: Dashboard → Developers → API keys
3. **Create Products**: Dashboard → Products → Create product
4. **Set Prices**: Add pricing for each plan
5. **Configure Webhooks**:
   - Endpoint URL: `https://yourdomain.com/api/payments/webhook`
   - Events: `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.deleted`
   - Copy webhook secret to environment variables

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Response Format
All responses follow a consistent format:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🔐 Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "subscriptionStatus": "inactive"
  }
}
```

### POST /auth/login
Authenticate user credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:** Same as registration

### GET /auth/me
Get current authenticated user profile.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "subscriptionStatus": "active",
    "currentPlan": "pro"
  }
}
```

## 💳 Payment Endpoints

### POST /payments/create-checkout-session
Create a Stripe checkout session for subscription.

**Headers:** Authorization required

**Request Body:**
```json
{
  "priceId": "price_xxx"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "cs_test_xxx"
}
```

### POST /payments/create-billing-portal-session
Create a Stripe billing portal session for subscription management.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "url": "https://billing.stripe.com/..."
}
```

### POST /payments/webhook
Stripe webhook endpoint for payment events.

**Headers:**
```
Content-Type: application/json
Stripe-Signature: webhook_signature
```

### GET /payments/verify-session
Verify payment completion status.

**Query Parameters:**
- `session_id`: Stripe checkout session ID

**Response:**
```json
{
  "success": true,
  "message": "Payment verified successfully",
  "session": {
    "payment_status": "paid",
    "customer": "cus_xxx",
    "subscription": "sub_xxx"
  }
}
```

## 👤 User Management Endpoints

### GET /users/profile
Get user profile information.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "subscriptionStatus": "active",
    "currentPlan": "pro",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

### PUT /users/profile
Update user profile information.

**Headers:** Authorization required

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith"
}
```

**Response:** Updated user object

### GET /users/subscription
Get user's current subscription details.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "subscription": {
    "planId": "pro",
    "status": "active",
    "currentPeriodEnd": "2023-12-01T00:00:00.000Z",
    "amount": 1999,
    "interval": "month"
  }
}
```

## 🗄️ Database Schema

### User Model
```javascript
{
  firstName: String (required),
  lastName: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  stripeCustomerId: String,
  subscriptionStatus: String (enum),
  currentPlan: String (enum),
  trialEndsAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Subscription Model
```javascript
{
  userId: ObjectId (ref: User),
  planId: String,
  status: String (enum),
  currentPeriodEnd: Date,
  stripeSubscriptionId: String (unique),
  stripeCustomerId: String,
  priceId: String,
  amount: Number,
  currency: String,
  interval: String (enum),
  cancelAtPeriodEnd: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔄 Stripe Webhook Events

The application handles the following Stripe webhook events:

- **`checkout.session.completed`**: Payment successful, create/update subscription
- **`invoice.paid`**: Subscription renewed, update billing period
- **`invoice.payment_failed`**: Payment failed, mark subscription as past_due
- **`customer.subscription.deleted`**: Subscription canceled, update user status

## 🛡️ Security Features

### Authentication & Authorization
- JWT tokens with configurable expiration
- Password hashing with bcrypt (12 salt rounds)
- Route-level authentication middleware
- Secure password validation

### Data Protection
- Input sanitization and validation
- SQL injection prevention (NoSQL)
- XSS protection through proper encoding
- Sensitive data exclusion from responses

### Payment Security
- Stripe signature verification for webhooks
- PCI compliance through Stripe's secure infrastructure
- No credit card data stored locally
- Secure token handling

### API Security
- CORS configuration for frontend access
- Rate limiting considerations
- Request logging for monitoring
- Error message sanitization

## 🚀 Deployment

### Production Environment Setup

1. **Set Environment Variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://...
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   JWT_SECRET=your_production_secret
   CLIENT_URL=https://yourdomain.com
   ```

2. **Build and Deploy**
   ```bash
   npm run build  # If using build process
   npm start      # Production server
   ```

### Deployment Platforms
- **Railway**: Full-stack with database
- **Heroku**: Traditional Node.js hosting
- **Vercel**: Serverless functions
- **AWS EC2**: Virtual server with full control
- **DigitalOcean**: Droplet with MongoDB

### Production Checklist
- [ ] Environment variables configured
- [ ] MongoDB connection string updated
- [ ] Stripe webhook endpoints configured
- [ ] CORS settings updated for production domain
- [ ] SSL certificate configured
- [ ] Database backups scheduled
- [ ] Monitoring and logging set up

## 🧪 Testing

### API Testing
```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test
```

### Manual Testing
Use tools like Postman or Insomnia for API testing:
1. Register a new user
2. Login to get JWT token
3. Test protected endpoints
4. Create checkout session
5. Verify payment completion

## 🐛 Troubleshooting

### Common Issues

**Database Connection Errors**
- Verify MongoDB is running
- Check connection string format
- Ensure network access to database

**Stripe Integration Issues**
- Verify API keys are correct
- Check webhook endpoint configuration
- Confirm price IDs match Stripe dashboard

**Authentication Problems**
- Verify JWT_SECRET is set
- Check token expiration settings
- Ensure proper Authorization headers

**CORS Errors**
- Verify CLIENT_URL matches frontend domain
- Check CORS middleware configuration
- Ensure proper headers in requests

## 📚 Additional Resources

### Documentation
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose ODM](https://mongoosejs.com/)
- [Stripe API Reference](https://stripe.com/docs/api)
- [JWT.io](https://jwt.io/)

### Learning Paths
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [Stripe Integration Guide](https://stripe.com/docs/payments)

### Community
- [Node.js Discord](https://discord.gg/nodejs)
- [MongoDB Community](https://community.mongodb.com/)
- [Stripe Developers](https://stripe.com/community)

## 🤝 API Development Best Practices

### Code Organization
- Separate concerns with controllers, models, routes
- Use middleware for cross-cutting concerns
- Implement proper error handling
- Write comprehensive documentation

### Security
- Validate all inputs
- Use parameterized queries
- Implement proper authentication
- Keep dependencies updated

### Performance
- Implement database indexing
- Use caching where appropriate
- Optimize database queries
- Monitor application performance

### Maintainability
- Write clean, readable code
- Use consistent naming conventions
- Document complex business logic
- Implement proper logging

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Happy Learning! 🎉**

This backend API demonstrates production-ready patterns for building scalable SaaS applications with secure payment processing. Each file includes detailed comments explaining the implementation, security considerations, and architectural decisions.