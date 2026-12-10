import express from 'express';
import { getMovements, createMovement } from '../controllers/inventoryController.js';

const router = express.Router();
router.get('/movements', getMovements);
router.post('/movements', createMovement);
export default router;