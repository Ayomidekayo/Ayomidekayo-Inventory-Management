import express from 'express';
import { monthlyReport } from '../controllers/reportController.js';
import { protect } from '../middlewares/authMiddleware.js';
const router = express.Router();
router.get('/monthly', protect, monthlyReport);
export default router;
