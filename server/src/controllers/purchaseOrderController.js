import PurchaseOrder from '../models/PurchaseOrder.js';
import Product from '../models/Product.js';
import InventoryMovement from '../models/InventoryMovement.js';

export const getPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find()
      .populate('supplierId', 'name phone')
      .populate('items.productId', 'name sku unit')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPurchaseOrder = async (req, res) => {
  try {
    const { supplierId, items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Add at least one item to the order' });
    }

    const totalCost = items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.unitCost), 0);
    const order = await PurchaseOrder.create({ supplierId, items, totalCost, status: 'Draft' });
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await PurchaseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase Order not found' });

    if (order.status === 'Received') {
      return res.status(400).json({ message: 'Order is already received and stocked' });
    }

    order.status = status;

    if (status === 'Received') {
      order.receivedAt = new Date();
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (product) {
          product.currentStock += item.quantity;
          product.costPrice = item.unitCost;
          await product.save();

          await InventoryMovement.create({
            productId: product._id,
            type: 'stock-in',
            quantity: item.quantity,
            reason: 'Purchase Order Received',
            reference: `PO-${order._id.toString().slice(-6).toUpperCase()}`,
          });
        }
      }
    }

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
