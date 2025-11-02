import express from 'express';
import { addItem, deleteItem, getItemById, getItems, releaseItem, updateItem } from '../controllers/itemController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/get', protect, getItems);           // all items
router.get('/:id', protect, getItemById);

router.post('/add', protect, addItem);
router.post('/release/:id', protect, releaseItem);
router.put("/:id", protect, updateItem);
router.delete("/:id", protect, deleteItem);                     // Soft delete

export default router;
