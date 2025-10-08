# 🇰🇪 M-Pesa Integration Guide for AquaHub

## 📋 Overview

This document provides a complete guide for the M-Pesa Daraja API integration in AquaHub, enabling Kenyan users to donate via M-Pesa STK Push payments.

## 🏗️ Architecture

### Backend Components
```
server/
├── models/
│   ├── Payment.js          # Enhanced payment model with M-Pesa support
│   └── Transaction.js      # M-Pesa transaction tracking
├── routes/
│   └── mpesa.js           # M-Pesa API endpoints
├── utils/
│   └── mpesaService.js    # M-Pesa Daraja service class
└── .env.example           # Environment variables template
```

### Frontend Components
```
src/
├── services/
│   └── mpesaService.ts    # M-Pesa API client
├── components/payments/
│   ├── SimpleDonationModal.tsx    # Payment modal
│   └── SimpleDonationButton.tsx   # Donation button
└── pages/
    └── Donate.tsx         # Dedicated donation page
```

## 🔧 Setup Instructions

### 1. Backend Setup

#### Install Dependencies
```bash
cd server
npm install axios
```

#### Environment Configuration
Copy `server/.env.example` to `server/.env` and configure:

```bash
# M-Pesa Configuration
MPESA_ENVIRONMENT=sandbox                    # or 'production'
MPESA_CONSUMER_KEY=your-consumer-key         # From Safaricom Developer Portal
MPESA_CONSUMER_SECRET=your-consumer-secret   # From Safaricom Developer Portal
MPESA_BUSINESS_SHORTCODE=174379              # Your paybill number
MPESA_PASSKEY=your-passkey                   # From Safaricom Developer Portal
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
```

#### Start Backend Server
```bash
cd server
npm run dev
```

### 2. Frontend Setup

#### Environment Configuration
Copy `.env.example` to `.env`:

```bash
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_ENABLE_MPESA=true
```

#### Start Frontend
```bash
npm run dev
```

## 🔑 Getting M-Pesa Credentials

### 1. Safaricom Developer Portal
1. Visit [Safaricom Developer Portal](https://developer.safaricom.co.ke/)
2. Create an account and login
3. Create a new app for STK Push

### 2. Required Credentials
- **Consumer Key**: Your app's consumer key
- **Consumer Secret**: Your app's consumer secret
- **Business Shortcode**: Your paybill number (use 174379 for sandbox)
- **Passkey**: Lipa Na M-Pesa passkey (provided by Safaricom)

### 3. Sandbox vs Production
- **Sandbox**: Use for testing with test phone numbers
- **Production**: Use for live payments with real money

## 📱 API Endpoints

### STK Push Initiation
```http
POST /api/mpesa/stk-push
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "phoneNumber": "0712345678",
  "amount": 100,
  "description": "Water project donation",
  "category": "donation"
}
```

### Payment Callback
```http
POST /api/mpesa/callback
Content-Type: application/json

{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "...",
      "CheckoutRequestID": "...",
      "ResultCode": 0,
      "ResultDesc": "...",
      "CallbackMetadata": { ... }
    }
  }
}
```

### Transaction Status
```http
GET /api/mpesa/status/:transactionId
Authorization: Bearer <jwt-token>
```

### Transaction History
```http
GET /api/mpesa/transactions?page=1&limit=10
Authorization: Bearer <jwt-token>
```

## 🧪 Testing

### 1. Sandbox Testing
Use these test credentials for sandbox:
- **Phone Number**: 254708374149
- **Amount**: 1-70000 KES
- **PIN**: Any 4-digit PIN

### 2. Callback URL Testing
For local development, use ngrok:
```bash
# Install ngrok
npm install -g ngrok

# Start your server
npm run dev

# In another terminal
ngrok http 5000

# Update MPESA_CALLBACK_URL with ngrok URL
MPESA_CALLBACK_URL=https://abc123.ngrok.io/api/mpesa/callback
```

### 3. Test Flow
1. Click donation button on frontend
2. Enter test phone number: 0708374149
3. Enter amount: 100
4. Submit payment
5. Check phone for M-Pesa prompt
6. Enter any 4-digit PIN
7. Payment should complete successfully

## 🔒 Security Considerations

### 1. Callback Validation
- Validate callback authenticity
- Check merchant request IDs
- Verify transaction amounts

### 2. Environment Variables
- Never commit credentials to version control
- Use different credentials for sandbox/production
- Rotate credentials regularly

### 3. Error Handling
- Log all payment attempts
- Handle network failures gracefully
- Provide clear error messages to users

## 📊 Database Schema

### Payment Model
```javascript
{
  user: ObjectId,
  amount: Number,
  currency: "KES",
  status: "pending|succeeded|failed",
  paymentMethod: "mpesa",
  mpesaReceiptNumber: String,
  checkoutRequestId: String,
  phoneNumber: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Model
```javascript
{
  user: ObjectId,
  payment: ObjectId,
  mpesaReceiptNumber: String,
  checkoutRequestId: String,
  merchantRequestId: String,
  phoneNumber: String,
  amount: Number,
  status: "pending|success|failed",
  callbackData: Object,
  initiatedAt: Date,
  completedAt: Date,
  expiresAt: Date
}
```

## 🚀 Deployment

### 1. Production Checklist
- [ ] Update M-Pesa credentials to production
- [ ] Set up HTTPS for callback URL
- [ ] Configure production database
- [ ] Set up monitoring and logging
- [ ] Test with real phone numbers

### 2. Environment Variables
```bash
# Production
MPESA_ENVIRONMENT=production
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
NODE_ENV=production
```

## 📈 Monitoring

### 1. Key Metrics
- Payment success rate
- Average transaction time
- Failed payment reasons
- User conversion rate

### 2. Logging
- All M-Pesa API calls
- Payment status changes
- Error occurrences
- User actions

## 🐛 Troubleshooting

### Common Issues

#### 1. "Invalid Phone Number"
- Ensure format: 254XXXXXXXXX
- Check for Safaricom numbers only
- Validate number length (12 digits)

#### 2. "Callback Not Received"
- Verify callback URL is accessible
- Check HTTPS requirement
- Ensure proper ngrok setup for development

#### 3. "Payment Timeout"
- Check M-Pesa service status
- Verify user has sufficient balance
- Ensure phone is active

#### 4. "Invalid Credentials"
- Verify consumer key/secret
- Check environment (sandbox vs production)
- Ensure credentials are not expired

## 📞 Support

### M-Pesa Support
- Email: apisupport@safaricom.co.ke
- Documentation: https://developer.safaricom.co.ke/docs

### AquaHub Support
- Check server logs for errors
- Verify environment configuration
- Test with sandbox credentials first

## 🎯 Next Steps

1. **Test Integration**: Use sandbox environment
2. **Get Production Credentials**: Apply to Safaricom
3. **Deploy Backend**: Set up production server
4. **Configure Webhooks**: Set up callback URL
5. **Go Live**: Switch to production environment

---

**🌊 AquaHub M-Pesa Integration - Bringing Clean Water Through Technology**
