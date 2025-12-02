import express from 'express';
import {
  getAllComplianceEvents,
  getComplianceEvent,
  createComplianceEvent,
  updateComplianceEvent,
  completeComplianceEvent,
  deleteComplianceEvent,
  getUpcomingComplianceEvents,
  getOverdueComplianceEvents,
} from '../controllers/complianceController';
import { protect, restrictTo } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get upcoming and overdue events
router.get('/upcoming', getUpcomingComplianceEvents);
router.get('/overdue', getOverdueComplianceEvents);

// CRUD routes
router.get('/', getAllComplianceEvents);
router.get('/:id', getComplianceEvent);
router.post('/', restrictTo('admin', 'partner', 'manager'), createComplianceEvent);
router.put('/:id', restrictTo('admin', 'partner', 'manager'), updateComplianceEvent);
router.delete('/:id', restrictTo('admin', 'partner', 'manager'), deleteComplianceEvent);

// Mark as complete (all authenticated users can mark as complete)
router.patch('/:id/complete', completeComplianceEvent);

export default router;
