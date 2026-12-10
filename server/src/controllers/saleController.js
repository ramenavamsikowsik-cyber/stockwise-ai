import Product from '../models/Product.js';
import Sale from '../models/Sale.js';
import InventoryMovement from '../models/InventoryMovement.js';

export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate('items.productId', 'name sku')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSale = async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Sale must include at least one item' });
    }

    let total = 0;
    const preparedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      if (product.currentStock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name} (Available: ${product.currentStock})`,
        });
      }

      total += product.sellingPrice * item.quantity;
      preparedItems.push({
        product,
        quantity: Number(item.quantity),
        unitPrice: product.sellingPrice,
      });
    }

    const sale = await Sale.create({
      items: preparedItems.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      total,
    });

    for (const item of preparedItems) {
      item.product.currentStock -= item.quantity;
      await item.product.save();

      await InventoryMovement.create({
        productId: item.product._id,
        type: 'stock-out',
        quantity: item.quantity,
        reason: 'Customer Sale',
        reference: `SALE-${sale._id.toString().slice(-6).toUpperCase()}`,
      });
    }

    res.status(201).json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};