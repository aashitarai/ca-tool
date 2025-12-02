import express from 'express';
import {
  getAllHolidays,
  getHoliday,
  createHoliday,
  updateHoliday,
  deleteHoliday,
  getUpcomingHolidays,
} from '../controllers/holidayController';
import { protect, restrictTo } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get upcoming holidays
router.get('/upcoming', getUpcomingHolidays);

// CRUD routes
router.get('/', getAllHolidays);
router.get('/:id', getHoliday);
router.post('/', restrictTo('admin', 'partner', 'manager'), createHoliday);
router.put('/:id', restrictTo('admin', 'partner', 'manager'), updateHoliday);
router.delete('/:id', restrictTo('admin', 'partner', 'manager'), deleteHoliday);

export default router;
