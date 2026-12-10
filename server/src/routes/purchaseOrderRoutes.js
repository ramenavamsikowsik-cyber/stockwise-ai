import express from 'express';
import { getPurchaseOrders, createPurchaseOrder, updateOrderStatus } from '../controllers/purchaseOrderController.js';
import { adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/', getPurchaseOrders);
router.post('/', adminOnly, createPurchaseOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);
export default router;