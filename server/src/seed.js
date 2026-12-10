import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import Supplier from './models/Supplier.js';
import Sale from './models/Sale.js';
import PurchaseOrder from './models/PurchaseOrder.js';
import InventoryMovement from './models/InventoryMovement.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for seeding...');

    await Promise.all([
      Product.deleteMany({}),
      Supplier.deleteMany({}),
      Sale.deleteMany({}),
      PurchaseOrder.deleteMany({}),
      InventoryMovement.deleteMany({}),
    ]);

    const suppliers = await Supplier.insertMany([
      {
        name: 'Sri Balaji Wholesale Traders',
        contactPerson: 'Ramesh Kumar',
        phone: '9876543210',
        email: 'orders@balajitraders.in',
        address: 'Begum Bazar, Hyderabad',
        leadTimeDays: 2,
      },
      {
        name: 'Deccan Dairy & Beverages Pvt Ltd',
        contactPerson: 'Anitha Reddy',
        phone: '9123456780',
        email: 'supply@deccandairy.in',
        address: 'Kukatpally, Hyderabad',
        leadTimeDays: 1,
      },
      {
        name: 'Metro FMCG Distributors',
        contactPerson: 'Suresh Nair',
        phone: '9988776655',
        email: 'dispatch@metrofmcg.in',
        address: 'Secunderabad, Telangana',
        leadTimeDays: 4,
      },
    ]);

    const products = await Product.insertMany([
      { name: 'Sona Masoori Rice 10kg', sku: 'GRC-RICE10', category: 'Grocery', unit: 'pcs', costPrice: 460, sellingPrice: 540, currentStock: 8, reorderLevel: 12 },
      { name: 'Toor Dal Premium 1kg', sku: 'GRC-TOOR01', category: 'Grocery', unit: 'kg', costPrice: 125, sellingPrice: 155, currentStock: 24, reorderLevel: 10 },
      { name: 'Sunflower Cooking Oil 1L', sku: 'GRC-OIL01', category: 'Grocery', unit: 'L', costPrice: 110, sellingPrice: 135, currentStock: 6, reorderLevel: 15 },
      { name: 'Amul Taaza Toned Milk 1L', sku: 'DRY-MILK01', category: 'Dairy', unit: 'L', costPrice: 52, sellingPrice: 60, currentStock: 14, reorderLevel: 20 },
      { name: 'Farm Fresh Paneer 200g', sku: 'DRY-PAN200', category: 'Dairy', unit: 'pcs', costPrice: 70, sellingPrice: 90, currentStock: 18, reorderLevel: 8 },
      { name: 'Masala Chai Tea Powder 500g', sku: 'BEV-TEA500', category: 'Beverages', unit: 'pcs', costPrice: 160, sellingPrice: 210, currentStock: 22, reorderLevel: 10 },
      { name: 'Filter Coffee Roast 250g', sku: 'BEV-COF250', category: 'Beverages', unit: 'pcs', costPrice: 140, sellingPrice: 195, currentStock: 5, reorderLevel: 8 },
      { name: 'Liquid Dishwash Gel 750ml', sku: 'HSH-DISH01', category: 'Household', unit: 'pcs', costPrice: 95, sellingPrice: 125, currentStock: 30, reorderLevel: 10 },
      { name: 'Organic Honey Jar 500g', sku: 'GRC-HON500', category: 'Grocery', unit: 'pcs', costPrice: 210, sellingPrice: 280, currentStock: 15, reorderLevel: 5 },
      { name: 'Whole Wheat Chakki Atta 5kg', sku: 'GRC-ATTA05', category: 'Grocery', unit: 'pcs', costPrice: 190, sellingPrice: 235, currentStock: 11, reorderLevel: 10 },
    ]);

    const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    const sampleSales = [
      { days: 6, items: [{ productId: products[0]._id, quantity: 3, unitPrice: 540 }, { productId: products[3]._id, quantity: 8, unitPrice: 60 }] },
      { days: 5, items: [{ productId: products[2]._id, quantity: 5, unitPrice: 135 }, { productId: products[5]._id, quantity: 4, unitPrice: 210 }] },
      { days: 4, items: [{ productId: products[0]._id, quantity: 4, unitPrice: 540 }, { productId: products[6]._id, quantity: 3, unitPrice: 195 }] },
      { days: 3, items: [{ productId: products[3]._id, quantity: 10, unitPrice: 60 }, { productId: products[4]._id, quantity: 6, unitPrice: 90 }] },
      { days: 2, items: [{ productId: products[2]._id, quantity: 6, unitPrice: 135 }, { productId: products[9]._id, quantity: 4, unitPrice: 235 }] },
      { days: 1, items: [{ productId: products[0]._id, quantity: 3, unitPrice: 540 }, { productId: products[6]._id, quantity: 4, unitPrice: 195 }] },
      { days: 0, items: [{ productId: products[3]._id, quantity: 6, unitPrice: 60 }, { productId: products[1]._id, quantity: 5, unitPrice: 155 }] },
    ];

    for (const s of sampleSales) {
      const total = s.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
      await Sale.create({ items: s.items, total, createdAt: daysAgo(s.days) });
    }

    await PurchaseOrder.create({
      supplierId: suppliers[0]._id,
      items: [{ productId: products[0]._id, quantity: 25, unitCost: 460 }],
      totalCost: 11500,
      status: 'Ordered',
    });

    await InventoryMovement.insertMany([
      { productId: products[0]._id, type: 'stock-in', quantity: 20, reason: 'Initial Warehouse Stock' },
      { productId: products[2]._id, type: 'stock-out', quantity: 11, reason: 'POS Retail Sales' },
      { productId: products[3]._id, type: 'stock-in', quantity: 40, reason: 'Morning Dairy Delivery' },
    ]);

    console.log('Seed completed! 10 Products, 3 Suppliers, 7 Days of Sales & 1 Active PO loaded.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDatabase();