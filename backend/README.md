# 🦷 Dentist Appointment System - Secure Backend

This is the secure backend server for handling Razorpay payment integration.

## 🔐 Security Features

1. **Server-side Order Creation** - Orders are created on the server, preventing amount tampering
2. **Payment Signature Verification** - All payments are cryptographically verified
3. **CORS Protection** - Only allowed origins can access the API
4. **Rate Limiting** - Prevents abuse and DDoS attacks
5. **Helmet Security Headers** - Protects against common vulnerabilities
6. **Environment Variables** - Sensitive keys are never exposed in code

## 📦 Installation

```bash
cd backend
npm install
```

## ⚙️ Configuration

1. **Get your Razorpay keys:**
   - Go to https://dashboard.razorpay.com
   - Navigate to Settings → API Keys
   - Generate/copy your Key ID and Key Secret

2. **Update the `.env` file:**
   ```env
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_secret_key_here
   ```

   ⚠️ **IMPORTANT:** Never commit `.env` to Git!

## 🚀 Running the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/razorpay/key` | GET | Get public Razorpay key |
| `/api/razorpay/create-order` | POST | Create a new order |
| `/api/razorpay/verify-payment` | POST | Verify payment signature |
| `/api/razorpay/payment/:id` | GET | Get payment details |
| `/api/razorpay/refund` | POST | Process refund (admin) |
| `/api/razorpay/webhook` | POST | Razorpay webhook handler |

## 🔄 Payment Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     SECURE PAYMENT FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Frontend                    2. Backend                      │
│     │                              │                            │
│     │── Request Create Order ────→ │                            │
│     │                              │── Create Order ──→ Razorpay│
│     │                              │←── Order ID ─────          │
│     │←── Order ID ────────────────│                            │
│     │                              │                            │
│  3. User pays via Razorpay Checkout                            │
│     │                              │                            │
│     │── Payment Response ────────→ │                            │
│     │   (order_id, payment_id,     │                            │
│     │    signature)                │                            │
│     │                              │── Verify Signature         │
│     │                              │   using HMAC-SHA256        │
│     │                              │                            │
│     │←── Verification Result ─────│                            │
│     │                              │                            │
│  4. Frontend confirms booking if verified                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🪝 Webhook Setup (Optional but Recommended)

1. Go to Razorpay Dashboard → Webhooks
2. Add new webhook URL: `https://your-domain.com/api/razorpay/webhook`
3. Select events: `payment.captured`, `payment.failed`, `order.paid`
4. Copy the webhook secret to your `.env` file:
   ```env
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

## 🧪 Testing

Use Razorpay test cards:

| Card Number | Expiry | CVV | Description |
|-------------|--------|-----|-------------|
| 4111 1111 1111 1111 | Any future | Any | Success |
| 4000 0000 0000 0002 | Any future | Any | Declined |

UPI Test ID: `success@razorpay`

## 🏭 Production Checklist

- [ ] Replace test keys with live keys
- [ ] Set `NODE_ENV=production`
- [ ] Use HTTPS
- [ ] Set up proper database (instead of in-memory storage)
- [ ] Configure webhook secret
- [ ] Set up logging and monitoring
- [ ] Enable proper authentication for admin endpoints

## 📁 Project Structure

```
backend/
├── .env              # Environment variables (NEVER commit!)
├── .gitignore        # Git ignore rules
├── package.json      # Dependencies
├── server.js         # Main server file
└── README.md         # This file
```

## 🆘 Troubleshooting

**"Invalid signature" error:**
- Ensure RAZORPAY_KEY_SECRET matches your dashboard

**CORS errors:**
- Check FRONTEND_URL in .env matches your React app URL

**Connection refused:**
- Make sure backend is running on port 5000
- Check if another process is using the port

## 📞 Support

For Razorpay issues: https://razorpay.com/support/
