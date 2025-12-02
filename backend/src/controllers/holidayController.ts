import { Request, Response } from 'express';
import Holiday from '../models/Holiday';
import { logger } from '../utils/logger';

// @desc    Get all holidays
// @route   GET /api/v1/holidays
// @access  Private
export const getAllHolidays = async (req: Request, res: Response) => {
  try {
    const { year } = req.query;

    const filter: any = {};

    // Filter by year if provided
    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31`);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const holidays = await Holiday.find(filter)
      .populate('createdBy', 'firstName lastName')
      .sort({ date: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        holidays,
        count: holidays.length,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching holidays:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get single holiday
// @route   GET /api/v1/holidays/:id
// @access  Private
export const getHoliday = async (req: Request, res: Response) => {
  try {
    const holiday = await Holiday.findById(req.params.id).populate(
      'createdBy',
      'firstName lastName email'
    );

    if (!holiday) {
      return res.status(404).json({
        status: 'error',
        message: 'Holiday not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { holiday },
    });
  } catch (error: any) {
    logger.error('Error fetching holiday:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Create holiday
// @route   POST /api/v1/holidays
// @access  Private (Admin only)
export const createHoliday = async (req: Request, res: Response) => {
  try {
    const holidayData = {
      ...req.body,
      createdBy: req.user._id,
    };

    const holiday = await Holiday.create(holidayData);

    logger.info(`Holiday created: ${holiday.name}`);

    res.status(201).json({
      status: 'success',
      message: 'Holiday created successfully',
      data: { holiday },
    });
  } catch (error: any) {
    logger.error('Error creating holiday:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Update holiday
// @route   PUT /api/v1/holidays/:id
// @access  Private (Admin only)
export const updateHoliday = async (req: Request, res: Response) => {
  try {
    const holiday = await Holiday.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!holiday) {
      return res.status(404).json({
        status: 'error',
        message: 'Holiday not found',
      });
    }

    logger.info(`Holiday updated: ${holiday.name}`);

    res.status(200).json({
      status: 'success',
      message: 'Holiday updated successfully',
      data: { holiday },
    });
  } catch (error: any) {
    logger.error('Error updating holiday:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Delete holiday
// @route   DELETE /api/v1/holidays/:id
// @access  Private (Admin only)
export const deleteHoliday = async (req: Request, res: Response) => {
  try {
    const holiday = await Holiday.findByIdAndDelete(req.params.id);

    if (!holiday) {
      return res.status(404).json({
        status: 'error',
        message: 'Holiday not found',
      });
    }

    logger.info(`Holiday deleted: ${holiday.name}`);

    res.status(200).json({
      status: 'success',
      message: 'Holiday deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting holiday:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get upcoming holidays (next 90 days)
// @route   GET /api/v1/holidays/upcoming
// @access  Private
export const getUpcomingHolidays = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const next90Days = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);

    const holidays = await Holiday.find({
      date: { $gte: today, $lte: next90Days },
    })
      .populate('createdBy', 'firstName lastName')
      .sort({ date: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        holidays,
        count: holidays.length,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching upcoming holidays:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
