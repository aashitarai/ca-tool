import { Request, Response } from 'express';
import Task from '../models/Task';
import { logger } from '../utils/logger';

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private
export const createTask = async (req: Request, res: Response) => {
  try {
    const taskData = {
      ...req.body,
      createdBy: (req as any).user._id,
    };

    const task = await Task.create(taskData);

    // Populate references
    await task.populate([
      { path: 'clientId', select: 'companyName contactPerson' },
      { path: 'assignedTo', select: 'firstName lastName email' },
      { path: 'createdBy', select: 'firstName lastName' },
    ]);

    logger.info(`New task created: ${task.taskId}`);

    res.status(201).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error creating task:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error creating task',
    });
  }
};

// @desc    Get all tasks with filters
// @route   GET /api/v1/tasks
// @access  Private
export const getAllTasks = async (req: Request, res: Response) => {
  try {
    const {
      status = 'all',
      priority = 'all',
      clientId,
      assignedTo,
      search = '',
      page = '1',
      limit = '50',
      sortBy = 'dueDate',
      sortOrder = 'asc',
    } = req.query;

    // Build query
    const query: any = {};

    // Status filter
    if (status !== 'all') {
      query.status = status;
    }

    // Priority filter
    if (priority !== 'all') {
      query.priority = priority;
    }

    // Client filter
    if (clientId) {
      query.clientId = clientId;
    }

    // Assigned to filter
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { taskId: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Sort
    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const tasks = await Task.find(query)
      .populate('clientId', 'companyName contactPerson')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const total = await Task.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        tasks,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching tasks:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching tasks',
    });
  }
};

// @desc    Get single task by ID
// @route   GET /api/v1/tasks/:id
// @access  Private
export const getTaskById = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('clientId', 'companyName contactPerson address')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('serviceId', 'name category')
      .populate('comments.userId', 'firstName lastName')
      .populate('subtasks.completedBy', 'firstName lastName')
      .populate('documents.uploadedBy', 'firstName lastName');

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching task:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching task',
    });
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
export const updateTask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('clientId', 'companyName contactPerson')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName');

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    logger.info(`Task updated: ${task.taskId}`);

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error updating task:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating task',
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private (admin, partner, manager)
export const deleteTask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    logger.info(`Task deleted: ${task.taskId}`);

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting task:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error deleting task',
    });
  }
};

// @desc    Update task status
// @route   PUT /api/v1/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req: Request, res: Response) => {
  try {
    const { status, comment } = req.body;

    // Build update object
    const updateData: any = {
      status,
    };

    // If completed, set completed date
    if (status === 'completed') {
      updateData.completedDate = new Date();
    }

    // Add to status history
    const statusHistoryEntry = {
      status,
      changedBy: (req as any).user._id,
      changedAt: new Date(),
      comment,
    };

    // Update task without running validators on unchanged fields
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        $set: updateData,
        $push: { statusHistory: statusHistoryEntry },
      },
      {
        new: true,
        runValidators: false, // Don't validate unchanged fields
      }
    ).populate([
      { path: 'clientId', select: 'companyName contactPerson' },
      { path: 'assignedTo', select: 'firstName lastName email' },
    ]);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    logger.info(`Task status updated: ${task.taskId} -> ${status}`);

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error updating task status:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating task status',
    });
  }
};

// @desc    Add comment to task
// @route   POST /api/v1/tasks/:id/comments
// @access  Private
export const addComment = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    task.comments.push({
      text: req.body.text,
      userId: (req as any).user._id,
      createdAt: new Date(),
      attachments: req.body.attachments || [],
    } as any);

    await task.save();

    await task.populate('comments.userId', 'firstName lastName');

    logger.info(`Comment added to task: ${task.taskId}`);

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error adding comment:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding comment',
    });
  }
};

// @desc    Add subtask to task
// @route   POST /api/v1/tasks/:id/subtasks
// @access  Private
export const addSubtask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    task.subtasks.push({
      title: req.body.title,
      description: req.body.description,
      completed: false,
    } as any);

    await task.save();

    logger.info(`Subtask added to task: ${task.taskId}`);

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error adding subtask:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error adding subtask',
    });
  }
};

// @desc    Update subtask
// @route   PUT /api/v1/tasks/:id/subtasks/:subtaskId
// @access  Private
export const updateSubtask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    const subtaskIndex = task.subtasks.findIndex(
      (st: any) => st._id.toString() === req.params.subtaskId
    );

    if (subtaskIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Subtask not found',
      });
    }

    // Update subtask
    Object.assign(task.subtasks[subtaskIndex], req.body);

    // If marking as completed
    if (req.body.completed) {
      (task.subtasks[subtaskIndex] as any).completedBy = (req as any).user._id;
      (task.subtasks[subtaskIndex] as any).completedAt = new Date();
    }

    await task.save();

    logger.info(`Subtask updated in task: ${task.taskId}`);

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (error: any) {
    logger.error('Error updating subtask:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating subtask',
    });
  }
};

// @desc    Get tasks for Kanban board grouped by status
// @route   GET /api/v1/tasks/kanban
// @access  Private
export const getKanbanTasks = async (req: Request, res: Response) => {
  try {
    const { clientId, assignedTo } = req.query;

    const query: any = {
      status: { $nin: ['completed', 'cancelled'] }, // Exclude completed and cancelled
    };

    if (clientId) {
      query.clientId = clientId;
    }

    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    const tasks = await Task.find(query)
      .populate('clientId', 'companyName')
      .populate('assignedTo', 'firstName lastName')
      .sort({ priority: -1, dueDate: 1 });

    // Group by status
    const kanbanData = {
      pending: tasks.filter((t) => t.status === 'pending'),
      'in-progress': tasks.filter((t) => t.status === 'in-progress'),
      'sent-for-review': tasks.filter((t) => t.status === 'sent-for-review'),
      'request-changes': tasks.filter((t) => t.status === 'request-changes'),
      'on-hold': tasks.filter((t) => t.status === 'on-hold'),
      overdue: tasks.filter((t) => t.status === 'overdue'),
    };

    res.status(200).json({
      status: 'success',
      data: kanbanData,
    });
  } catch (error: any) {
    logger.error('Error fetching Kanban tasks:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching Kanban tasks',
    });
  }
};

// @desc    Get task statistics/dashboard
// @route   GET /api/v1/tasks/stats
// @access  Private
export const getTaskStats = async (req: Request, res: Response) => {
  try {
    const total = await Task.countDocuments();
    const pending = await Task.countDocuments({ status: 'pending' });
    const inProgress = await Task.countDocuments({ status: 'in-progress' });
    const completed = await Task.countDocuments({ status: 'completed' });
    const overdue = await Task.countDocuments({ status: 'overdue' });

    const highPriority = await Task.countDocuments({
      priority: { $in: ['high', 'urgent'] },
      status: { $nin: ['completed', 'cancelled'] },
    });

    const dueSoon = await Task.countDocuments({
      dueDate: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next 7 days
      },
      status: { $nin: ['completed', 'cancelled'] },
    });

    res.status(200).json({
      status: 'success',
      data: {
        total,
        pending,
        inProgress,
        completed,
        overdue,
        highPriority,
        dueSoon,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching task stats:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching task stats',
    });
  }
};

// @desc    Get tasks by client ID
// @route   GET /api/v1/clients/:clientId/tasks
// @access  Private
export const getTasksByClient = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.find({ clientId: req.params.clientId })
      .populate('assignedTo', 'firstName lastName')
      .populate('createdBy', 'firstName lastName')
      .sort({ dueDate: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        tasks,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching tasks by client:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching tasks by client',
    });
  }
};

// @desc    Upload document to task
// @route   POST /api/v1/tasks/:id/documents
// @access  Private
export const uploadTaskDocument = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found',
      });
    }

    // In a real implementation, this would handle file upload using multer
    // For now, we'll accept document data from the request body
    const { name, url, category } = req.body;

    if (!name || !url) {
      return res.status(400).json({
        status: 'error',
        message: 'Document name and URL are required',
      });
    }

    task.documents.push({
      name,
      url,
      category: category || 'general',
      uploadedBy: (req as any).user._id,
      uploadedAt: new Date(),
    } as any);

    await task.save();

    logger.info(`Document uploaded to task: ${task.taskId}`);

    res.status(201).json({
      status: 'success',
      message: 'Document uploaded successfully',
      data: {
        document: task.documents[task.documents.length - 1],
      },
    });
  } catch (error: any) {
    logger.error('Error uploading document to task:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error uploading document to task',
    });
  }
};
