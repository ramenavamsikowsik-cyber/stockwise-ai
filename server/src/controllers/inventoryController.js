import Product from '../models/Product.js';
import InventoryMovement from '../models/InventoryMovement.js';

export const getMovements = async (req, res) => {
  try {
    const movements = await InventoryMovement.find()
      .populate('productId', 'name sku unit')
      .sort({ createdAt: -1 });
    res.json(movements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMovement = async (req, res) => {
  try {
    const { productId, type, quantity, reason, reference, notes } = req.body;
    const qty = Number(quantity);

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (type === 'stock-in') {
      if (qty <= 0) return res.status(400).json({ message: 'Quantity must be positive' });
      product.currentStock += qty;
    } else if (type === 'stock-out') {
      if (qty <= 0) return res.status(400).json({ message: 'Quantity must be positive' });
      if (product.currentStock < qty) {
        return res.status(400).json({
          message: `Insufficient stock. Only ${product.currentStock} available.`,
        });
      }
      product.currentStock -= qty;
    } else if (type === 'adjustment') {
      if (qty < 0) return res.status(400).json({ message: 'Adjusted stock cannot be negative' });
      product.currentStock = qty;
    }

    await product.save();
    const movement = await InventoryMovement.create({
      productId,
      type,
      quantity: qty,
      reason,
      reference,
      notes,
    });

    res.status(201).json({ movement, updatedStock: product.currentStock });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};