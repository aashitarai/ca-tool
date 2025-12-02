import express from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  checkIn,
  checkOut,
  getAttendance,
  applyLeave,
  updateLeaveStatus,
  getLeaves,
  getUserLoad,
  getTeamStats,
  createReimbursement,
  updateLeaveBalance,
} from '../controllers/userController';
import { protect, restrictTo } from '../middleware/auth';

const router = express.Router();

// Protect all routes
router.use(protect);

// Team stats route (must be before /:id routes)
router.get('/stats/team', restrictTo('admin', 'partner', 'manager'), getTeamStats);

// Main CRUD routes
router
  .route('/')
  .get(getAllUsers)
  .post(restrictTo('admin', 'partner'), createUser);

// Leave status update (must be before /:id routes)
router.put('/leaves/:leaveId', restrictTo('admin', 'partner', 'manager'), updateLeaveStatus);

// Attendance routes
router.post('/:id/attendance/check-in', checkIn);
router.post('/:id/attendance/check-out', checkOut);
router.get('/:id/attendance', getAttendance);

// Leave routes
router.get('/:id/leaves', getLeaves);
router.post('/:id/leaves', applyLeave);
router.put('/:id/leave-balance', restrictTo('admin', 'partner'), updateLeaveBalance);

// User load/workload route
router.get('/:id/load', getUserLoad);

// Reimbursement routes
router.post('/:id/reimbursements', createReimbursement);

// Single user routes (must be last to avoid conflicts)
router
  .route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(restrictTo('admin', 'partner'), deleteUser);

export default router;
