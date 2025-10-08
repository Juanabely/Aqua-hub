# 🧪 AquaHub M-Pesa Integration Testing Guide

## 🚀 Quick Start

Both your frontend and backend servers are now running successfully:

- **Frontend**: http://localhost:5173 (React + Vite)
- **Backend**: http://localhost:5000 (Express + MongoDB)
- **API Documentation**: http://localhost:5000

## 📱 Testing M-Pesa Integration

### 1. **Frontend Testing**

#### Landing Page
1. Visit: http://localhost:5173
2. Scroll to "How You Can Help" section
3. Click "Get Started" button in the "Give Donation" card
4. **Expected**: M-Pesa donation modal should open

#### Dedicated Donation Page
1. Visit: http://localhost:5173/donate (if route exists)
2. Try different donation amounts
3. Test custom donation functionality

### 2. **M-Pesa Payment Flow**

#### Test Data (Sandbox)
```
Phone Number: 254708374149 (or 0708374149)
Amount: 1-70000 KES
PIN: Any 4-digit number
```

#### Step-by-Step Test
1. **Open Donation Modal**
   - Click any donation button
   - Modal should open with phone and amount fields

2. **Enter Test Data**
   - Phone: `0708 374 149` (auto-formats)
   - Amount: `100` (or any amount 1-70000)
   - Click "Pay KES 100"

3. **Expected Behavior**
   - Modal shows "Processing Payment"
   - Spinning loader appears
   - Message: "Check your phone for M-Pesa prompt"

4. **Sandbox Simulation**
   - In sandbox mode, payment will timeout after 60 seconds
   - Or you can simulate success/failure in Safaricom portal

### 3. **API Endpoint Testing**

#### Test M-Pesa Endpoints (requires authentication)
```bash
# 1. First, create a user account via frontend signup
# 2. Login to get JWT token
# 3. Test M-Pesa endpoints with token

# Example: Initiate STK Push
curl -X POST http://localhost:5000/api/mpesa/stk-push \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "phoneNumber": "254708374149",
    "amount": 100,
    "description": "Test donation"
  }'
```

## 🔧 Configuration Status

### ✅ Backend Configuration
- **MongoDB**: ✅ Connected
- **M-Pesa Service**: ✅ Configured with sandbox credentials
- **Routes**: ✅ All M-Pesa endpoints loaded
- **Models**: ✅ Payment and Transaction models ready

### ✅ Frontend Configuration
- **React Components**: ✅ SimpleDonationModal, SimpleDonationButton
- **API Service**: ✅ M-Pesa service client configured
- **UI Integration**: ✅ Landing page donation button active

### ⚠️ Environment Variables
```bash
# Backend (.env) - CONFIGURED
MPESA_ENVIRONMENT=sandbox ✅
MPESA_CONSUMER_KEY=*** ✅
MPESA_CONSUMER_SECRET=*** ✅
MPESA_BUSINESS_SHORTCODE=174379 ✅
MPESA_PASSKEY=*** ✅
MPESA_CALLBACK_URL=https://your-domain.com/api/mpesa/callback ⚠️

# Frontend (.env) - NEEDS SETUP
VITE_API_URL=http://localhost:5000/api ⚠️
```

## 🚨 Known Limitations (Sandbox Mode)

### 1. **Callback URL Issue**
- Current callback URL is placeholder
- For testing, you need ngrok or public URL
- Payments will timeout without proper callback

### 2. **Authentication Required**
- M-Pesa endpoints require user login
- Must signup/login first before testing payments

### 3. **Sandbox Behavior**
- Test transactions may timeout
- Success/failure can be simulated
- No real money involved

## 🔧 Next Steps for Full Testing

### 1. **Set Up Callback URL**
```bash
# Install ngrok
npm install -g ngrok

# Start ngrok tunnel
ngrok http 5000

# Update server/.env
MPESA_CALLBACK_URL=https://abc123.ngrok.io/api/mpesa/callback
```

### 2. **Create Frontend Environment**
```bash
# Create .env in root directory
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

### 3. **Test Complete Flow**
1. Signup/Login via frontend
2. Initiate M-Pesa payment
3. Check callback handling
4. Verify database updates

## 📊 Database Verification

### Check Payment Records
```javascript
// In MongoDB shell or Compass
db.payments.find().sort({createdAt: -1}).limit(5)
db.transactions.find().sort({createdAt: -1}).limit(5)
```

## 🐛 Troubleshooting

### Common Issues

#### 1. **"Network Error"**
- Check if backend server is running on port 5000
- Verify CORS configuration allows frontend origin

#### 2. **"Authentication Required"**
- User must be logged in to access M-Pesa endpoints
- Check JWT token in localStorage

#### 3. **"Payment Timeout"**
- Normal in sandbox without proper callback URL
- Set up ngrok for testing callbacks

#### 4. **"Invalid Phone Number"**
- Use format: 254708374149 or 0708374149
- Only Safaricom numbers supported

## 🎯 Success Indicators

### ✅ Working Integration
- [ ] Donation modal opens without errors
- [ ] Phone number auto-formats correctly
- [ ] Amount validation works (1-70000 KES)
- [ ] STK Push initiates successfully
- [ ] Processing state shows correctly
- [ ] Database records created
- [ ] Callback handling works (with ngrok)

### 📈 Ready for Production
- [ ] Production M-Pesa credentials configured
- [ ] HTTPS callback URL set up
- [ ] Error handling tested
- [ ] User experience optimized
- [ ] Security measures in place

---

**🌊 Your M-Pesa integration is ready for testing! Start with the frontend donation flow and work your way through the complete payment process.**
