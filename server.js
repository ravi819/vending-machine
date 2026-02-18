const express = require('express');
const cors = require('cors');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const WebSocket = require('ws');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Razorpay configuration
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxx', // Replace with your key
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'your_secret_key'
});

// In-memory database (Replace with MongoDB/PostgreSQL in production)
let products = [
  { id: 1, name: "Thums Up", size: "300ml Can", price: 35, category: "cola", stock: 25, slot: "A1", emoji: "🥤" },
  { id: 2, name: "Coca-Cola", size: "300ml Can", price: 35, category: "cola", stock: 30, slot: "A2", emoji: "🫧" },
  { id: 3, name: "Pepsi", size: "300ml Can", price: 30, category: "cola", stock: 28, slot: "A3", emoji: "🫧" },
  { id: 4, name: "Sprite", size: "250ml Can", price: 30, category: "cola", stock: 22, slot: "A4", emoji: "💚" },
  { id: 5, name: "Limca", size: "300ml Can", price: 30, category: "cola", stock: 20, slot: "A5", emoji: "🍋" },
  { id: 6, name: "Maaza Mango", size: "250ml Tetra", price: 25, category: "juice", stock: 15, slot: "B1", emoji: "🥭" },
  { id: 7, name: "Frooti", size: "200ml Pack", price: 20, category: "juice", stock: 18, slot: "B2", emoji: "🍊" },
  { id: 8, name: "Real Orange", size: "200ml Pack", price: 30, category: "juice", stock: 12, slot: "B3", emoji: "🍊" },
  { id: 9, name: "Sting", size: "250ml Can", price: 30, category: "energy", stock: 20, slot: "C1", emoji: "⚡" },
  { id: 10, name: "Red Bull", size: "250ml Can", price: 115, category: "energy", stock: 8, slot: "C2", emoji: "🐂" },
  { id: 11, name: "Monster", size: "355ml Can", price: 150, category: "energy", stock: 0, slot: "C3", emoji: "🟢" },
  { id: 12, name: "Bisleri Water", size: "500ml Bottle", price: 20, category: "water", stock: 40, slot: "D1", emoji: "💧" }
];

let transactions = [];
let machineStatus = {
  temperature: 5.2,
  isOnline: true,
  lastHeartbeat: new Date(),
  totalSalesToday: 0,
  totalSalesAmount: 0,
  lowStockItems: []
};

// WebSocket server for real-time updates
const wss = new WebSocket.Server({ noServer: true });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  ws.send(JSON.stringify({ type: 'connected', message: 'Connected to vending machine' }));

  ws.on('close', () => {
    clients.delete(ws);
  });
});

// Broadcast to all connected clients
function broadcast(data) {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

// ==================== PRODUCTS API ====================

// Get all products
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  let filtered = products;
  
  if (category && category !== 'all') {
    filtered = products.filter(p => p.category === category);
  }
  
  res.json({
    success: true,
    products: filtered
  });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

// Update product stock (admin only)
app.put('/api/products/:id/stock', (req, res) => {
  const { stock } = req.body;
  const product = products.find(p => p.id === parseInt(req.params.id));
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  
  product.stock = stock;
  checkLowStock();
  broadcast({ type: 'stock_updated', product });
  
  res.json({ success: true, product });
});

// ==================== PAYMENT API ====================

// Create Razorpay order for UPI payment
app.post('/api/payment/create-order', async (req, res) => {
  try {
    const { amount, productId, quantity } = req.body;
    
    const product = products.find(p => p.id === productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: 'Insufficient stock' });
    }
    
    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: {
        productId,
        productName: product.name,
        quantity
      }
    };
    
    const order = await razorpay.orders.create(options);
    
    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: razorpay.key_id
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    res.status(500).json({ success: false, message: 'Payment order creation failed' });
  }
});

// Verify Razorpay payment signature
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, productId, quantity } = req.body;
    
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', razorpay.key_secret)
      .update(sign.toString())
      .digest('hex');
    
    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
    
    // Payment verified - process transaction
    const result = await processTransaction(productId, quantity, 'upi', {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id
    });
    
    res.json(result);
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed' });
  }
});

// Cash payment (simulated - in real hardware, this would be triggered by bill acceptor)
app.post('/api/payment/cash', async (req, res) => {
  try {
    const { productId, quantity, amountInserted } = req.body;
    
    const product = products.find(p => p.id === productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    const totalAmount = product.price * quantity;
    
    if (amountInserted < totalAmount) {
      return res.status(400).json({ 
        success: false, 
        message: 'Insufficient amount',
        required: totalAmount,
        inserted: amountInserted
      });
    }
    
    const result = await processTransaction(productId, quantity, 'cash', {
      amountInserted,
      change: amountInserted - totalAmount
    });
    
    res.json(result);
  } catch (error) {
    console.error('Cash payment error:', error);
    res.status(500).json({ success: false, message: 'Payment processing failed' });
  }
});

// Card payment (simulated - in real hardware, this would be triggered by card reader)
app.post('/api/payment/card', async (req, res) => {
  try {
    const { productId, quantity, cardLast4 } = req.body;
    
    const result = await processTransaction(productId, quantity, 'card', {
      cardLast4: cardLast4 || '****'
    });
    
    res.json(result);
  } catch (error) {
    console.error('Card payment error:', error);
    res.status(500).json({ success: false, message: 'Card payment failed' });
  }
});

// ==================== TRANSACTION PROCESSING ====================

async function processTransaction(productId, quantity, paymentMethod, paymentDetails) {
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    throw new Error('Product not found');
  }
  
  if (product.stock < quantity) {
    throw new Error('Insufficient stock');
  }
  
  // Calculate total
  const totalAmount = product.price * quantity;
  
  // Create transaction record
  const transaction = {
    id: transactions.length + 1,
    productId,
    productName: product.name,
    quantity,
    totalAmount,
    paymentMethod,
    paymentDetails,
    timestamp: new Date(),
    status: 'completed'
  };
  
  transactions.push(transaction);
  
  // Update stock
  product.stock -= quantity;
  
  // Update machine stats
  machineStatus.totalSalesToday += quantity;
  machineStatus.totalSalesAmount += totalAmount;
  
  // Check for low stock
  checkLowStock();
  
  // Broadcast to connected clients
  broadcast({
    type: 'transaction_completed',
    transaction,
    product
  });
  
  // Simulate dispense command to hardware
  await dispenseProduct(product.slot, quantity);
  
  return {
    success: true,
    transaction,
    product,
    message: 'Transaction completed successfully'
  };
}

// Simulate product dispensing (would control actual motors in production)
async function dispenseProduct(slot, quantity) {
  console.log(`Dispensing ${quantity} item(s) from slot ${slot}`);
  
  // Simulate dispensing delay
  return new Promise((resolve) => {
    setTimeout(() => {
      broadcast({
        type: 'dispensing',
        slot,
        quantity,
        status: 'in_progress'
      });
      
      setTimeout(() => {
        broadcast({
          type: 'dispensing',
          slot,
          quantity,
          status: 'completed'
        });
        resolve();
      }, 2000);
    }, 500);
  });
}

// ==================== TRANSACTIONS API ====================

// Get all transactions
app.get('/api/transactions', (req, res) => {
  const { limit = 50, date } = req.query;
  
  let filtered = transactions;
  
  if (date) {
    const targetDate = new Date(date);
    filtered = transactions.filter(t => {
      const tDate = new Date(t.timestamp);
      return tDate.toDateString() === targetDate.toDateString();
    });
  }
  
  const limited = filtered.slice(-limit);
  
  res.json({
    success: true,
    transactions: limited.reverse(),
    total: filtered.length
  });
});

// Get transaction stats
app.get('/api/transactions/stats', (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayTransactions = transactions.filter(t => new Date(t.timestamp) >= today);
  const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
  const todayCount = todayTransactions.length;
  
  const paymentBreakdown = {
    upi: todayTransactions.filter(t => t.paymentMethod === 'upi').length,
    cash: todayTransactions.filter(t => t.paymentMethod === 'cash').length,
    card: todayTransactions.filter(t => t.paymentMethod === 'card').length
  };
  
  const topProducts = {};
  todayTransactions.forEach(t => {
    if (!topProducts[t.productName]) {
      topProducts[t.productName] = { count: 0, revenue: 0 };
    }
    topProducts[t.productName].count += t.quantity;
    topProducts[t.productName].revenue += t.totalAmount;
  });
  
  res.json({
    success: true,
    stats: {
      today: {
        revenue: todayRevenue,
        transactions: todayCount,
        items: todayTransactions.reduce((sum, t) => sum + t.quantity, 0)
      },
      paymentBreakdown,
      topProducts: Object.entries(topProducts)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 5)
        .map(([name, data]) => ({ name, ...data }))
    }
  });
});

// ==================== MACHINE STATUS API ====================

// Get machine status
app.get('/api/machine/status', (req, res) => {
  res.json({
    success: true,
    status: machineStatus
  });
});

// Update temperature (would be called by temperature sensor)
app.post('/api/machine/temperature', (req, res) => {
  const { temperature } = req.body;
  machineStatus.temperature = temperature;
  machineStatus.lastHeartbeat = new Date();
  
  // Alert if temperature is out of range
  if (temperature < 2 || temperature > 8) {
    broadcast({
      type: 'temperature_alert',
      temperature,
      message: 'Temperature out of safe range!'
    });
  }
  
  res.json({ success: true, temperature });
});

// Machine heartbeat (keeps status updated)
app.post('/api/machine/heartbeat', (req, res) => {
  machineStatus.lastHeartbeat = new Date();
  machineStatus.isOnline = true;
  res.json({ success: true, timestamp: machineStatus.lastHeartbeat });
});

// Check for low stock items
function checkLowStock() {
  const lowStockThreshold = 5;
  machineStatus.lowStockItems = products
    .filter(p => p.stock <= lowStockThreshold && p.stock > 0)
    .map(p => ({ id: p.id, name: p.name, stock: p.stock }));
  
  if (machineStatus.lowStockItems.length > 0) {
    broadcast({
      type: 'low_stock_alert',
      items: machineStatus.lowStockItems
    });
  }
}

// Run initial stock check
checkLowStock();

// Simulate temperature updates (in production, this would come from actual sensor)
setInterval(() => {
  machineStatus.temperature = 4 + (Math.random() * 2); // Random between 4-6°C
  broadcast({
    type: 'temperature_update',
    temperature: machineStatus.temperature
  });
}, 30000); // Every 30 seconds

// ==================== SERVER SETUP ====================

const server = app.listen(PORT, () => {
  console.log(`🧊 CoolDrink Vending Machine API running on http://localhost:${PORT}`);
  console.log(`📊 WebSocket server ready for real-time updates`);
  console.log(`💳 Razorpay integration enabled`);
});

// Attach WebSocket server
server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

module.exports = app;
