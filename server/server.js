const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const paymentRoutes = require('./routes/payments');
const mpesaRoutes = require('./routes/mpesa');
const adminRoutes = require('./routes/admin');
const healthRoutes = require('./routes/health');

const app = express();

// Security middleware
app.use(helmet());
// Removed problematic mongoSanitize() middleware due to compatibility issues

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Stripe webhook (must be before express.json())
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/mpesa', mpesaRoutes);
app.use('/api/admin', adminRoutes);

// API Documentation - Basic HTML endpoint
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Aqua Reach Hub API</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                margin: 0;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                min-height: 100vh;
            }
            .container {
                max-width: 800px;
                margin: 0 auto;
                background: rgba(255, 255, 255, 0.1);
                padding: 30px;
                border-radius: 15px;
                backdrop-filter: blur(10px);
            }
            h1 {
                text-align: center;
                margin-bottom: 30px;
                font-size: 2.5em;
                text-shadow: 0 2px 4px rgba(0,0,0,0.3);
            }
            .endpoint {
                background: rgba(255, 255, 255, 0.2);
                margin: 10px 0;
                padding: 15px;
                border-radius: 8px;
                border-left: 4px solid #4CAF50;
            }
            .method {
                font-weight: bold;
                color: #4CAF50;
                margin-right: 15px;
            }
            .url {
                font-family: 'Courier New', monospace;
                background: rgba(0, 0, 0, 0.2);
                padding: 5px 10px;
                border-radius: 4px;
            }
            .description {
                margin-top: 5px;
                color: rgba(255, 255, 255, 0.9);
            }
            .section {
                margin-bottom: 30px;
            }
            .section h2 {
                color: #FFD700;
                border-bottom: 2px solid rgba(255, 215, 0, 0.3);
                padding-bottom: 10px;
            }
            .status {
                text-align: center;
                margin: 20px 0;
                font-size: 1.2em;
            }
            .status.running {
                color: #4CAF50;
            }
            .footer {
                text-align: center;
                margin-top: 40px;
                color: rgba(255, 255, 255, 0.7);
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🌊 Aqua Reach Hub API</h1>
            <div class="status running">✅ Server Status: Running on port ${process.env.PORT || 5000}</div>

            <div class="section">
                <h2>🔐 Authentication</h2>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/auth/signup</span>
                    <div class="description">Register a new user account</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/auth/verify-email</span>
                    <div class="description">Verify email with OTP</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/auth/login</span>
                    <div class="description">Login with email and password</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/auth/me</span>
                    <div class="description">Get current user profile (Protected)</div>
                </div>
            </div>

            <div class="section">
                <h2>👤 User Management</h2>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/users/profile</span>
                    <div class="description">Get user profile (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">PUT</span>
                    <span class="url">/api/users/profile</span>
                    <div class="description">Update user profile (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">PUT</span>
                    <span class="url">/api/users/location</span>
                    <div class="description">Update user location (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/users/payments</span>
                    <div class="description">Get user payment history (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/users/stats</span>
                    <div class="description">Get user statistics (Protected)</div>
                </div>
            </div>

            <div class="section">
                <h2>💳 Payments</h2>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/payments/create-payment-intent</span>
                    <div class="description">Create Stripe payment intent (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/payments/webhook</span>
                    <div class="description">Stripe webhook endpoint</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/payments/history</span>
                    <div class="description">Get payment history (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/payments/stats</span>
                    <div class="description">Get payment statistics (Protected)</div>
                </div>
            </div>

            <div class="section">
                <h2>📱 M-Pesa Payments</h2>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/mpesa/stk-push</span>
                    <div class="description">Initiate M-Pesa STK Push payment (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/mpesa/callback</span>
                    <div class="description">M-Pesa payment callback endpoint</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/mpesa/status/:transactionId</span>
                    <div class="description">Check M-Pesa transaction status (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/mpesa/transactions</span>
                    <div class="description">Get user's M-Pesa transactions (Protected)</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/mpesa/validate-phone</span>
                    <div class="description">Validate Kenyan phone number (Protected)</div>
                </div>
            </div>

            <div class="section">
                <h2>⚙️ Admin Panel</h2>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/admin/users</span>
                    <div class="description">Get all users (Admin only)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/admin/payments</span>
                    <div class="description">Get all payments (Admin only)</div>
                </div>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/api/admin/stats</span>
                    <div class="description">Get dashboard statistics (Admin only)</div>
                </div>
                <div class="endpoint">
                    <span class="method">POST</span>
                    <span class="url">/api/admin/invite</span>
                    <div class="description">Send invitation (Admin only)</div>
                </div>
            </div>

            <div class="section">
                <h2>🔍 System</h2>
                <div class="endpoint">
                    <span class="method">GET</span>
                    <span class="url">/health</span>
                    <div class="description">Server health check</div>
                </div>
            </div>

            <div class="footer">
                <p>🚀 Aqua Reach Hub - Community Water Project API</p>
                <p>Built with Express.js | MongoDB | M-Pesa | Stripe | JWT Authentication</p>
            </div>
        </div>
    </body>
    </html>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

module.exports = app;