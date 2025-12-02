import express from 'express';
import {
  getAllNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  togglePin,
  deleteNotice,
} from '../controllers/noticeController';
import { protect, restrictTo } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Public routes (all authenticated users)
router.get('/', getAllNotices);
router.get('/:id', getNoticeById);

// Admin only routes
router.post('/', restrictTo('admin'), createNotice);
router.put('/:id', restrictTo('admin'), updateNotice);
router.patch('/:id/toggle-pin', restrictTo('admin'), togglePin);
router.delete('/:id', restrictTo('admin'), deleteNotice);

export default router;
