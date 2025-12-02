import { Request, Response } from 'express';
import ComplianceEvent from '../models/ComplianceEvent';
import { logger } from '../utils/logger';

// @desc    Get all compliance events
// @route   GET /api/v1/compliance
// @access  Private
export const getAllComplianceEvents = async (req: Request, res: Response) => {
  try {
    const { type, status, month, year } = req.query;

    // Build filter
    const filter: any = {};

    if (type && type !== 'all') {
      filter.type = type;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    // Filter by month and year if provided
    if (month && year) {
      const startDate = new Date(Number(year), Number(month) - 1, 1);
      const endDate = new Date(Number(year), Number(month), 0, 23, 59, 59);
      filter.dueDate = { $gte: startDate, $lte: endDate };
    }

    const events = await ComplianceEvent.find(filter)
      .populate('createdBy', 'firstName lastName')
      .populate('completedBy', 'firstName lastName')
      .populate('clients', 'companyName')
      .sort({ dueDate: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        events,
        count: events.length,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching compliance events:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get single compliance event
// @route   GET /api/v1/compliance/:id
// @access  Private
export const getComplianceEvent = async (req: Request, res: Response) => {
  try {
    const event = await ComplianceEvent.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email')
      .populate('completedBy', 'firstName lastName email')
      .populate('clients', 'companyName email phone');

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Compliance event not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { event },
    });
  } catch (error: any) {
    logger.error('Error fetching compliance event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Create compliance event
// @route   POST /api/v1/compliance
// @access  Private (Admin only)
export const createComplianceEvent = async (req: Request, res: Response) => {
  try {
    const eventData = {
      ...req.body,
      createdBy: req.user._id,
    };

    const event = await ComplianceEvent.create(eventData);

    logger.info(`Compliance event created: ${event.title}`);

    res.status(201).json({
      status: 'success',
      message: 'Compliance event created successfully',
      data: { event },
    });
  } catch (error: any) {
    logger.error('Error creating compliance event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Update compliance event
// @route   PUT /api/v1/compliance/:id
// @access  Private (Admin only)
export const updateComplianceEvent = async (req: Request, res: Response) => {
  try {
    const event = await ComplianceEvent.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Compliance event not found',
      });
    }

    logger.info(`Compliance event updated: ${event.title}`);

    res.status(200).json({
      status: 'success',
      message: 'Compliance event updated successfully',
      data: { event },
    });
  } catch (error: any) {
    logger.error('Error updating compliance event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Mark compliance event as completed
// @route   PATCH /api/v1/compliance/:id/complete
// @access  Private
export const completeComplianceEvent = async (req: Request, res: Response) => {
  try {
    const { notes } = req.body;

    const event = await ComplianceEvent.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'completed',
          completedBy: req.user._id,
          completedAt: new Date(),
          notes: notes || '',
        },
      },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Compliance event not found',
      });
    }

    logger.info(`Compliance event completed: ${event.title}`);

    res.status(200).json({
      status: 'success',
      message: 'Compliance event marked as completed',
      data: { event },
    });
  } catch (error: any) {
    logger.error('Error completing compliance event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Delete compliance event
// @route   DELETE /api/v1/compliance/:id
// @access  Private (Admin only)
export const deleteComplianceEvent = async (req: Request, res: Response) => {
  try {
    const event = await ComplianceEvent.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Compliance event not found',
      });
    }

    logger.info(`Compliance event deleted: ${event.title}`);

    res.status(200).json({
      status: 'success',
      message: 'Compliance event deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting compliance event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get upcoming compliance events (next 30 days)
// @route   GET /api/v1/compliance/upcoming
// @access  Private
export const getUpcomingComplianceEvents = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const next30Days = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const events = await ComplianceEvent.find({
      dueDate: { $gte: today, $lte: next30Days },
      status: { $ne: 'completed' },
    })
      .populate('createdBy', 'firstName lastName')
      .populate('clients', 'companyName')
      .sort({ dueDate: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        events,
        count: events.length,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching upcoming compliance events:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get overdue compliance events
// @route   GET /api/v1/compliance/overdue
// @access  Private
export const getOverdueComplianceEvents = async (req: Request, res: Response) => {
  try {
    const today = new Date();

    const events = await ComplianceEvent.find({
      dueDate: { $lt: today },
      status: { $ne: 'completed' },
    })
      .populate('createdBy', 'firstName lastName')
      .populate('clients', 'companyName')
      .sort({ dueDate: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        events,
        count: events.length,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching overdue compliance events:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
