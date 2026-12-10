import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import saleRoutes from './routes/saleRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import purchaseOrderRoutes from './routes/purchaseOrderRoutes.js';
import { protect } from './middleware/authMiddleware.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import forecastRoutes from './routes/forecastRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    status: 'Running',
    app: 'StockWise AI Backend API',
    auth: 'JWT Role-Based Access Enabled',
  });
});

app.get('/api/health', (req, res) => {
  res.json({ message: 'StockWise Backend is working!' });
});

// Public authentication routes
app.use('/api/auth', authRoutes);

// Protected ERP routes (require valid JWT token)
app.use('/api/products', protect, productRoutes);
app.use('/api/inventory', protect, inventoryRoutes);
app.use('/api/sales', protect, saleRoutes);
app.use('/api/suppliers', protect, supplierRoutes);
app.use('/api/purchase-orders', protect, purchaseOrderRoutes);
app.use('/api/dashboard', protect, dashboardRoutes);
app.use('/api/forecast', protect, forecastRoutes);
app.use('/api/dashboard', protect, dashboardRoutes);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
  });