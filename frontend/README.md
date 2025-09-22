# SaaS Application with Stripe Integration - Frontend

## 🚀 Overview

This is a comprehensive **Software-as-a-Service (SaaS) application** built with the MERN stack (MongoDB, Express.js, React, Node.js) and integrated with **Stripe** for payment processing. The frontend is built with **React** and **Vite**, providing a modern, fast development experience.

### 🎯 Learning Objectives

This codebase serves as a complete learning resource for:
- **Full-Stack Development**: Complete MERN stack implementation
- **Payment Integration**: Production-ready Stripe payment processing
- **Authentication Systems**: JWT-based user management
- **React Best Practices**: Modern React patterns and hooks
- **API Integration**: RESTful API communication
- **State Management**: Context API for global state
- **User Experience**: Seamless payment flows and error handling

## 🏗️ Architecture

### Frontend Stack
- **React 18** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API communication
- **CSS Modules** - Component-scoped styling
- **ESLint** - Code quality and consistency

### Key Components

#### Authentication Flow
- **Login/Register Components**: User authentication interface
- **AuthContext**: Global authentication state management
- **Protected Routes**: Route-level access control

#### Payment Integration
- **SubscriptionPlans**: Pricing display and plan selection
- **Stripe Service**: Frontend Stripe.js integration
- **PaymentSuccess/Canceled**: Post-payment status handling
- **UserSubscription**: Active subscription management

#### Core Features
- **Dashboard**: Personalized user dashboard
- **Navbar**: Authentication-aware navigation
- **API Service**: Centralized HTTP client configuration

## 📁 Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/         # React components
│   │   ├── Auth/          # Authentication components
│   │   ├── Common/        # Shared components (Navbar)
│   │   ├── Dashboard/     # Dashboard components
│   │   └── Payments/      # Payment-related components
│   ├── context/           # React Context providers
│   │   └── AuthContext.jsx # Authentication state
│   ├── services/          # API and external service integrations
│   │   ├── api.js        # Axios configuration
│   │   └── stripe.js     # Stripe.js integration
│   ├── App.jsx           # Main application component
│   ├── App.css           # Global styles
│   └── main.jsx          # Application entry point
├── index.html            # HTML template
├── vite.config.js        # Vite configuration
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- Backend server running (see backend README)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the frontend directory:
   ```env
   VITE_APP_API_URL=http://localhost:5000/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   VITE_STRIPE_BASIC_PRICE_ID=price_basic_plan_id
   VITE_STRIPE_PRO_PRICE_ID=price_pro_plan_id
   VITE_STRIPE_ENTERPRISE_PRICE_ID=price_enterprise_plan_id
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173`

## 🎨 Features

### 🔐 Authentication
- User registration with email validation
- Secure login with JWT tokens
- Persistent authentication state
- Automatic logout on token expiration
- Protected routes and components

### 💳 Payment Processing
- **Stripe Checkout Integration**: Secure payment processing
- **Subscription Plans**: Multiple pricing tiers
- **Billing Portal**: Self-service subscription management
- **Payment Verification**: Post-payment status confirmation
- **Trial Support**: Free trial period handling

### 👤 User Dashboard
- Personalized welcome experience
- Subscription status display
- Plan upgrade/downgrade options
- Billing history access
- Account management

### 🎯 User Experience
- Responsive design for all devices
- Loading states and error handling
- Clear success/failure feedback
- Intuitive navigation flow
- Accessibility considerations

## 🔧 Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | `pk_test_...` |
| `VITE_STRIPE_BASIC_PRICE_ID` | Basic plan price ID | `price_...` |
| `VITE_STRIPE_PRO_PRICE_ID` | Pro plan price ID | `price_...` |
| `VITE_STRIPE_ENTERPRISE_PRICE_ID` | Enterprise plan price ID | `price_...` |

### Stripe Setup

1. **Create Stripe Account**: Sign up at [stripe.com](https://stripe.com)
2. **Get API Keys**: Dashboard → Developers → API keys
3. **Create Products**: Dashboard → Products → Create product
4. **Set Prices**: Add pricing for each plan
5. **Configure Webhooks**: For production deployment

## 📱 Component Documentation

### Authentication Components

#### `Login.jsx`
- Email/password authentication
- Form validation and error handling
- Navigation to dashboard on success
- Link to registration page

#### `Register.jsx`
- Multi-field registration form
- Password confirmation validation
- Automatic Stripe customer creation
- Immediate login after registration

### Payment Components

#### `SubscriptionPlans.jsx`
- Dynamic pricing display
- Plan comparison features
- Stripe Checkout integration
- Loading states and error handling

#### `PaymentSuccess.jsx`
- Post-payment verification
- Automatic redirect to dashboard
- Session ID reference for support
- Success confirmation messaging

#### `UserSubscription.jsx`
- Active subscription display
- Billing portal integration
- Status formatting and indicators
- Subscription management actions

### Core Components

#### `Navbar.jsx`
- Authentication-aware navigation
- User greeting and logout
- Responsive navigation menu
- Brand identity display

#### `Dashboard.jsx`
- Personalized user dashboard
- Subscription status checking
- Conditional content rendering
- Error handling for data loading

## 🔄 Application Flow

1. **Landing**: User visits application
2. **Authentication**: Login or register account
3. **Dashboard**: View subscription status
4. **Subscription**: Choose and purchase plan
5. **Payment**: Secure Stripe Checkout process
6. **Confirmation**: Payment verification and activation
7. **Management**: Billing portal for subscription changes

## 🎓 Learning Topics Covered

### React Fundamentals
- Component composition and props
- State management with hooks
- Event handling and form controls
- Conditional rendering patterns
- Component lifecycle and effects

### Advanced React Patterns
- Custom hooks for reusable logic
- Context API for global state
- Higher-order components
- Render props and children patterns
- Error boundaries and error handling

### API Integration
- Axios configuration and interceptors
- Authentication header management
- Error response handling
- Loading state management
- API response normalization

### Payment Integration
- Stripe.js integration
- Checkout session management
- Webhook event handling
- Subscription lifecycle management
- Billing portal integration

### Security Best Practices
- Environment variable usage
- Token-based authentication
- Secure API communication
- Input validation and sanitization
- Error message sanitization

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deployment Platforms
- **Vercel**: Optimized for React/Vite applications
- **Netlify**: Great static site hosting with form handling
- **Railway**: Full-stack deployment with database
- **Heroku**: Traditional cloud platform

### Environment Setup for Production
- Set production API URLs
- Configure production Stripe keys
- Set up proper CORS policies
- Configure webhook endpoints

## 🐛 Troubleshooting

### Common Issues

**API Connection Errors**
- Verify backend server is running
- Check `VITE_APP_API_URL` configuration
- Ensure CORS is properly configured

**Stripe Integration Issues**
- Verify publishable key is correct
- Check price IDs match Stripe dashboard
- Ensure webhook endpoints are configured

**Authentication Problems**
- Clear browser localStorage
- Check JWT token expiration
- Verify backend authentication middleware

**Build Errors**
- Clear node_modules and reinstall
- Check Node.js version compatibility
- Verify all environment variables are set

## 📚 Additional Resources

### Documentation
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Stripe Documentation](https://stripe.com/docs)
- [React Router](https://reactrouter.com)

### Learning Paths
- [MERN Stack Tutorial](https://www.mongodb.com/languages/mern-stack-tutorial)
- [Stripe Integration Guide](https://stripe.com/docs/payments)
- [React Best Practices](https://react.dev/learn)

### Community
- [React Discord](https://discord.gg/reactiflux)
- [Stripe Community](https://stripe.com/community)
- [MERN Stack Reddit](https://reddit.com/r/MERNStack)

## 🤝 Contributing

This codebase is designed as a learning resource. Contributions that enhance educational value are welcome:

1. Fork the repository
2. Create a feature branch
3. Add comprehensive comments
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Happy Learning! 🎉**

This application demonstrates production-ready patterns for building SaaS applications with payment processing. Each component includes detailed comments explaining the implementation, business logic, and learning concepts.
