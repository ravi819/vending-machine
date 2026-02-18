# CoolDrink Vending Machine - Backend API

Backend API for Indian cold drinks vending machine with Razorpay UPI integration, real-time monitoring, and inventory management.

## 🚀 Features

- **Payment Integration**
  - Razorpay UPI/QR Code payments
  - Cash payment handling
  - Card/NFC payment support
  - Payment verification & validation

- **Product Management**
  - CRUD operations for products
  - Stock tracking & alerts
  - Category management
  - Real-time inventory updates

- **Transaction Management**
  - Complete transaction history
  - Sales analytics & statistics
  - Revenue tracking
  - Payment method breakdown

- **Machine Monitoring**
  - Real-time temperature monitoring
  - Machine health status
  - Low stock alerts
  - WebSocket for live updates

## 📋 Prerequisites

- Node.js v16 or higher
- npm or yarn
- Razorpay account (for UPI payments)

## 🔧 Installation

1. **Clone and navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Get Razorpay credentials:**
   - Sign up at https://razorpay.com/
   - Go to Dashboard → Settings → API Keys
   - Copy your `Key ID` and `Key Secret`
   - Paste them in `.env` file

5. **Start the server:**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

Server will run on `http://localhost:3000`

## 📡 API Endpoints

### Products

#### Get All Products
```http
GET /api/products
Query params: ?category=cola|juice|energy|water|all
```

#### Get Single Product
```http
GET /api/products/:id
```

#### Update Product Stock (Admin)
```http
PUT /api/products/:id/stock
Body: { "stock": 25 }
```

### Payments

#### Create Razorpay Order (UPI)
```http
POST /api/payment/create-order
Body: {
  "amount": 35,
  "productId": 1,
  "quantity": 1
}

Response: {
  "orderId": "order_xxxxx",
  "amount": 3500,
  "currency": "INR",
  "key": "rzp_test_xxxxx"
}
```

#### Verify Payment
```http
POST /api/payment/verify
Body: {
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "signature_xxxxx",
  "productId": 1,
  "quantity": 1
}
```

#### Cash Payment
```http
POST /api/payment/cash
Body: {
  "productId": 1,
  "quantity": 1,
  "amountInserted": 50
}
```

#### Card Payment
```http
POST /api/payment/card
Body: {
  "productId": 1,
  "quantity": 1,
  "cardLast4": "4242"
}
```

### Transactions

#### Get Transactions
```http
GET /api/transactions
Query params: ?limit=50&date=2024-02-18
```

#### Get Transaction Statistics
```http
GET /api/transactions/stats

Response: {
  "today": {
    "revenue": 450,
    "transactions": 15,
    "items": 18
  },
  "paymentBreakdown": {
    "upi": 10,
    "cash": 3,
    "card": 2
  },
  "topProducts": [...]
}
```

### Machine Status

#### Get Machine Status
```http
GET /api/machine/status

Response: {
  "temperature": 5.2,
  "isOnline": true,
  "lastHeartbeat": "2024-02-18T10:30:00Z",
  "totalSalesToday": 18,
  "totalSalesAmount": 450,
  "lowStockItems": [...]
}
```

#### Update Temperature
```http
POST /api/machine/temperature
Body: { "temperature": 5.5 }
```

#### Machine Heartbeat
```http
POST /api/machine/heartbeat
```

### Health Check
```http
GET /health
```

## 🔌 WebSocket Integration

Connect to WebSocket for real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:3000');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  switch(data.type) {
    case 'transaction_completed':
      console.log('New sale:', data.transaction);
      break;
    case 'low_stock_alert':
      console.log('Low stock:', data.items);
      break;
    case 'temperature_alert':
      console.log('Temperature issue:', data.temperature);
      break;
    case 'temperature_update':
      console.log('Temperature:', data.temperature);
      break;
  }
};
```

## 💳 Razorpay Integration (Frontend)

To integrate Razorpay on the frontend:

```javascript
// 1. Create order from backend
const response = await fetch('http://localhost:3000/api/payment/create-order', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ amount: 35, productId: 1, quantity: 1 })
});

const { orderId, amount, currency, key } = await response.json();

// 2. Open Razorpay checkout
const options = {
  key: key,
  amount: amount,
  currency: currency,
  order_id: orderId,
  name: 'CoolDrink Vending',
  description: 'Thums Up 300ml',
  handler: async function(response) {
    // 3. Verify payment
    const verifyResponse = await fetch('http://localhost:3000/api/payment/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        productId: 1,
        quantity: 1
      })
    });
    
    const result = await verifyResponse.json();
    if (result.success) {
      console.log('Payment successful!');
    }
  }
};

const rzp = new Razorpay(options);
rzp.open();
```

## 🗄️ Database Migration

Current implementation uses in-memory storage. For production, migrate to:

### MongoDB Example:
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  category: String,
  slot: String
});

const Product = mongoose.model('Product', productSchema);
```

### PostgreSQL Example:
```javascript
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Query
const products = await pool.query('SELECT * FROM products WHERE stock > 0');
```

## 🔔 SMS Alerts Setup

Using MSG91 for low stock alerts:

```javascript
const axios = require('axios');

async function sendSMSAlert(message) {
  await axios.get('https://api.msg91.com/api/sendhttp.php', {
    params: {
      authkey: process.env.MSG91_AUTH_KEY,
      mobiles: process.env.ALERT_PHONE_NUMBER,
      message: message,
      sender: 'VNDMCH',
      route: 4
    }
  });
}
```

## 📊 Production Deployment

### Deploy to DigitalOcean / AWS / Heroku:

1. **Set environment variables**
2. **Use process manager:**
   ```bash
   npm install -g pm2
   pm2 start server.js --name vending-api
   pm2 startup
   pm2 save
   ```
3. **Setup reverse proxy (Nginx)**
4. **Enable HTTPS with Let's Encrypt**
5. **Setup MongoDB/PostgreSQL**

## 🔒 Security Checklist

- [ ] Use HTTPS in production
- [ ] Implement rate limiting
- [ ] Add authentication for admin endpoints
- [ ] Validate all inputs
- [ ] Store API keys in environment variables
- [ ] Enable CORS only for trusted domains
- [ ] Implement logging and monitoring
- [ ] Regular security audits

## 📝 License

MIT License

## 🤝 Support

For issues, contact: support@cooldrink.in
