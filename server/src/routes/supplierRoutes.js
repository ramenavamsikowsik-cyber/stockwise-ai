import express from 'express';
import { getSuppliers, createSupplier, deleteSupplier } from '../controllers/supplierController.js';
import { adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/', getSuppliers);
router.post('/', adminOnly, createSupplier);
router.delete('/:id', adminOnly, deleteSupplier);
export default router;