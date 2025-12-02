import express from 'express';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  addComment,
  addSubtask,
  updateSubtask,
  getKanbanTasks,
  getTaskStats,
  uploadTaskDocument,
} from '../controllers/taskController';
import { protect, restrictTo } from '../middleware/auth';

const router = express.Router();

// Protect all routes
router.use(protect);

// Stats and Kanban routes (must be before /:id routes)
router.get('/stats', getTaskStats);
router.get('/kanban', getKanbanTasks);

// Main CRUD routes
router.route('/').get(getAllTasks).post(createTask);

// Status update route
router.put('/:id/status', updateTaskStatus);

// Comments routes
router.post('/:id/comments', addComment);

// Subtasks routes
router.post('/:id/subtasks', addSubtask);
router.put('/:id/subtasks/:subtaskId', updateSubtask);

// Documents route
router.post('/:id/documents', uploadTaskDocument);

// Single task routes (must be last to avoid conflicts)
router
  .route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(restrictTo('admin', 'partner', 'manager'), deleteTask);

export default router;
