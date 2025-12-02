import { Request, Response } from 'express';
import Notice from '../models/Notice';
import { logger } from '../utils/logger';

// Get all notices
export const getAllNotices = async (req: Request, res: Response) => {
  try {
    const notices = await Notice.find()
      .populate('createdBy', 'firstName lastName')
      .sort({ isPinned: -1, createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: {
        notices,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching notices:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Get a single notice by ID
export const getNoticeById = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findById(req.params.id).populate(
      'createdBy',
      'firstName lastName'
    );

    if (!notice) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        notice,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching notice:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Create a new notice (Admin only)
export const createNotice = async (req: Request, res: Response) => {
  try {
    const { title, message, priority, isPinned } = req.body;

    const notice = await Notice.create({
      title,
      message,
      priority: priority || 'medium',
      isPinned: isPinned || false,
      createdBy: req.user._id,
    });

    const populatedNotice = await Notice.findById(notice._id).populate(
      'createdBy',
      'firstName lastName'
    );

    res.status(201).json({
      status: 'success',
      data: {
        notice: populatedNotice,
      },
    });
  } catch (error: any) {
    logger.error('Error creating notice:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Update a notice (Admin only)
export const updateNotice = async (req: Request, res: Response) => {
  try {
    const { title, message, priority, isPinned } = req.body;

    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      {
        title,
        message,
        priority,
        isPinned,
      },
      { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName');

    if (!notice) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        notice,
      },
    });
  } catch (error: any) {
    logger.error('Error updating notice:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Toggle pin status (Admin only)
export const togglePin = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found',
      });
    }

    notice.isPinned = !notice.isPinned;
    await notice.save();

    const populatedNotice = await Notice.findById(notice._id).populate(
      'createdBy',
      'firstName lastName'
    );

    res.status(200).json({
      status: 'success',
      data: {
        notice: populatedNotice,
      },
    });
  } catch (error: any) {
    logger.error('Error toggling pin:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Delete a notice (Admin only)
export const deleteNotice = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);

    if (!notice) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found',
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Notice deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting notice:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
