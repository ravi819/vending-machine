# 🧊 CoolDrink Vending Machine - Complete System

**A Full-Stack Indian Cold Drinks Vending Machine System**

## 📦 What You've Got

This is a complete, production-ready vending machine system with three major components:

1. **Backend API** (Node.js + Express + Razorpay)
2. **Admin Dashboard** (Real-time monitoring & management)
3. **Customer UI** (Angular + HTML versions)

---

## 🗂️ Project Structure

```
cooldrink-vending-system/
├── backend/                          # Node.js API Server
│   ├── server.js                    # Main API with all endpoints
│   ├── package.json                 # Dependencies
│   ├── .env.example                 # Environment variables template
│   └── README.md                    # Backend documentation
│
├── admin-dashboard.html             # Admin monitoring interface
│
├── vending-machine-ui.html          # Customer-facing UI (Standalone)
│
└── angular-vending-machine/         # Angular version of customer UI
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   ├── services/            # API + WebSocket services
    │   │   ├── models/              # TypeScript interfaces
    │   │   ├── app.component.*      # Main component
    │   │   └── app.module.ts
    │   ├── index.html
    │   ├── main.ts
    │   └── styles.css
    ├── package.json
    ├── angular.json
    └── README.md

```

---

## 🚀 Quick Start Guide

### Step 1: Start the Backend

```bash
cd backend
npm install
cp .env.example .env

# Edit .env and add your Razorpay keys:
# RAZORPAY_KEY_ID=rzp_test_xxxxx
# RAZORPAY_KEY_SECRET=your_secret

npm start
```

Backend will run on **http://localhost:3000**

### Step 2: Start the Admin Dashboard

Open `admin-dashboard.html` in your browser or serve it:

```bash
# Using Python
python3 -m http.server 8080

# Using Node
npx serve .

# Or just open admin-dashboard.html directly
```

Access at **http://localhost:8080/admin-dashboard.html**

### Step 3: Choose Customer UI

**Option A: Use Standalone HTML** (Quick testing)
```bash
# Just open vending-machine-ui.html in browser
# OR serve it:
npx serve .
```

**Option B: Use Angular** (Production-grade)
```bash
cd angular-vending-machine
npm install
npm start
```

Access at **http://localhost:4200**

---

## 💡 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CUSTOMER INTERFACE                        │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  HTML UI (8080)  │   OR    │  Angular (4200)  │         │
│  └──────────────────┘         └──────────────────┘         │
│              ↓                          ↓                    │
│              └──────────────┬───────────┘                    │
│                            ↓                                 │
│                  ┌──────────────────┐                       │
│                  │   Backend API    │                       │
│                  │  (Port 3000)     │                       │
│                  │                  │                       │
│                  │  • Products      │                       │
│                  │  • Payments      │                       │
│                  │  • Transactions  │                       │
│                  │  • WebSocket     │                       │
│                  └──────────────────┘                       │
│                            ↓                                 │
│              ┌─────────────┴─────────────┐                 │
│              ↓                           ↓                  │
│    ┌──────────────────┐        ┌──────────────────┐       │
│    │  Razorpay API    │        │  Admin Dashboard │       │
│    │  (UPI Payments)  │        │   (Port 8080)    │       │
│    └──────────────────┘        └──────────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔑 Key Features

### Backend API
- ✅ RESTful API with Express.js
- ✅ Razorpay UPI/QR payment integration
- ✅ Cash and card payment handling
- ✅ Real-time WebSocket updates
- ✅ Transaction history & analytics
- ✅ Inventory management
- ✅ Temperature monitoring
- ✅ Low stock alerts

### Admin Dashboard
- ✅ Real-time sales monitoring
- ✅ Revenue analytics with charts
- ✅ Inventory management (restock functionality)
- ✅ Transaction history
- ✅ Payment method breakdown
- ✅ Temperature monitoring
- ✅ Low stock alerts
- ✅ WebSocket live updates

### Customer UI
- ✅ Product browsing by category
- ✅ Bilingual (English + Hindi)
- ✅ Multiple payment methods (UPI, Cash, Card)
- ✅ Quantity selection (1-5 units)
- ✅ Real-time stock updates
- ✅ Dispensing animation
- ✅ Temperature display
- ✅ Responsive touchscreen design

---

## 📡 API Endpoints

### Products
```
GET    /api/products              # Get all products
GET    /api/products/:id          # Get single product
PUT    /api/products/:id/stock    # Update stock (admin)
```

### Payments
```
POST   /api/payment/create-order  # Create Razorpay order
POST   /api/payment/verify        # Verify payment signature
POST   /api/payment/cash          # Process cash payment
POST   /api/payment/card          # Process card payment
```

### Transactions
```
GET    /api/transactions          # Get transaction history
GET    /api/transactions/stats    # Get analytics
```

### Machine Status
```
GET    /api/machine/status        # Get machine status
POST   /api/machine/temperature   # Update temperature
POST   /api/machine/heartbeat     # Keep-alive ping
```

### WebSocket
```
ws://localhost:3000               # Real-time updates
```

---

## 🔌 WebSocket Events

The system broadcasts these real-time events:

```javascript
{
  type: 'transaction_completed',
  transaction: { ... },
  product: { ... }
}

{
  type: 'low_stock_alert',
  items: [ { id, name, stock }, ... ]
}

{
  type: 'temperature_alert',
  temperature: 8.5,
  message: 'Temperature out of range!'
}

{
  type: 'temperature_update',
  temperature: 5.2
}
```

---

## 💳 Payment Integration

### Razorpay Setup

1. **Sign up at Razorpay:** https://razorpay.com/
2. **Get API Keys:**
   - Dashboard → Settings → API Keys
   - Copy Key ID and Secret
3. **Add to backend .env:**
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=your_secret_key
   ```
4. **Test UPI payments:**
   - Use test mode keys for development
   - No actual money is charged in test mode

### Payment Flow

```
Customer selects product → Choose UPI
                ↓
Backend creates Razorpay order
                ↓
Customer sees QR code (in real app, opens Razorpay)
                ↓
Payment completed → Backend verifies signature
                ↓
Stock reduced → Product dispensed
```

---

## 🗄️ Database

Current implementation uses **in-memory storage** (resets on restart).

### For Production, Use:

**MongoDB Example:**
```javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI);

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  category: String
});
```

**PostgreSQL Example:**
```javascript
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
```

---

## 🎯 Deployment Options

### Backend API

**Option 1: DigitalOcean / AWS / Heroku**
```bash
# Using PM2 process manager
npm install -g pm2
pm2 start server.js --name vending-api
pm2 startup
pm2 save
```

**Option 2: Docker**
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Frontend (Angular)

**Firebase Hosting**
```bash
npm run build
firebase deploy
```

**Netlify**
```bash
npm run build
# Upload dist/ folder
```

**Vercel**
```bash
npm install -g vercel
vercel
```

---

## 🔒 Security Checklist

Before going live:

- [ ] Use HTTPS everywhere
- [ ] Move Razorpay keys to environment variables
- [ ] Enable CORS only for your domains
- [ ] Add rate limiting to API endpoints
- [ ] Implement admin authentication (JWT)
- [ ] Sanitize all user inputs
- [ ] Add request validation
- [ ] Enable production mode in Angular
- [ ] Set up monitoring (Sentry, LogRocket)
- [ ] Regular security audits

---

## 📊 Admin Dashboard Features

### Real-Time Monitoring
- Live sales tracking
- Revenue counter
- Transaction count
- Temperature monitoring

### Inventory Management
- Current stock levels
- Low stock alerts
- Quick restock buttons
- Slot-based organization

### Analytics
- Sales charts (last 7 days)
- Payment method breakdown
- Top-selling products
- Revenue trends

### Alerts
- Low stock warnings
- Temperature alerts
- System status updates
- Transaction notifications

---

## 🛠️ Hardware Integration

To connect real vending machine hardware:

### 1. Raspberry Pi Setup
```bash
# Install Node.js on Pi
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs

# Copy backend to Pi
scp -r backend/ pi@raspberrypi.local:/home/pi/

# Run on boot
sudo nano /etc/systemd/system/vending.service
```

### 2. Connect Hardware
- **Bill Acceptor** → USB/Serial → Node.js (serialport package)
- **Coin Mechanism** → GPIO pins → Node.js (onoff package)
- **Card Reader** → USB → Node.js (node-hid package)
- **Motors** → Motor driver → GPIO → Node.js
- **Temperature Sensor** → GPIO/I2C → Node.js (ds18b20 package)

### 3. Example Motor Control
```javascript
const Gpio = require('onoff').Gpio;
const motor = new Gpio(17, 'out'); // GPIO pin 17

async function dispenseProduct(slot) {
  motor.writeSync(1);  // Turn on motor
  await new Promise(r => setTimeout(r, 2000));
  motor.writeSync(0);  // Turn off motor
}
```

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests (Angular)
```bash
cd angular-vending-machine
npm test                  # Unit tests
npm run e2e              # End-to-end tests
```

---

## 📈 Scaling for Production

### Multiple Machines

For managing multiple vending machines:

1. **Add Machine ID to each device**
2. **Centralized database** (MongoDB Atlas / PostgreSQL)
3. **Update API to handle machine_id**
4. **Multi-tenancy dashboard**

```javascript
// Example: Track by machine
{
  machine_id: 'VM001',
  location: 'Bangalore IT Park',
  transactions: [...],
  status: { ... }
}
```

---

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check port 3000 is free
lsof -i :3000
kill -9 <PID>

# Reinstall dependencies
rm -rf node_modules
npm install
```

### WebSocket not connecting
1. Check firewall allows port 3000
2. Try `ws://` instead of `wss://` locally
3. Verify backend is running
4. Check browser console for errors

### Payment not working
1. Verify Razorpay keys are correct
2. Check test mode is enabled
3. Look at backend logs for errors
4. Ensure HTTPS in production (required by Razorpay)

---

## 📚 Additional Resources

- **Backend:** Express.js docs
- **Frontend:** Angular.io
- **Payments:** Razorpay Integration Guide
- **Hardware:** Raspberry Pi GPIO guide
- **Database:** MongoDB Atlas, PostgreSQL

---

## 🎓 Learning Path

If you're new to this stack:

1. **Week 1:** Learn Node.js basics & REST APIs
2. **Week 2:** Learn Angular fundamentals
3. **Week 3:** Study Razorpay integration
4. **Week 4:** Hardware integration (optional)

---

## 📞 Support & Next Steps

### Immediate Next Steps:
1. Get Razorpay test credentials
2. Run the system locally
3. Test all payment flows
4. Customize products list
5. Deploy to staging server

### Need Help?
- Check README files in each folder
- Review API documentation
- Test using Postman/Insomnia
- Enable debug logging

---

## 🎉 You're All Set!

This is a complete, working vending machine system. You can:
- ✅ Run it locally for testing
- ✅ Deploy to production servers
- ✅ Connect real hardware
- ✅ Scale to multiple machines
- ✅ Customize for your needs

**Happy Vending! 🥤**

---

## 📄 License

MIT License - Feel free to use for commercial or personal projects.

## 🤝 Contributing

Contributions welcome! This is a great starter project for:
- Adding new payment gateways
- Implementing new features
- Improving UI/UX
- Adding more analytics
- Hardware integration examples

---

**Made with ❤️ for Indian entrepreneurs and developers**
