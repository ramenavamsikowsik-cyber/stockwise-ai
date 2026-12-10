import express from 'express';
import { getRestockForecast, askInventoryCopilot } from '../controllers/forecastController.js';

const router = express.Router();
router.get('/', getRestockForecast);
router.post('/ask', askInventoryCopilot);
export default router;