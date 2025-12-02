import { Request, Response } from 'express';
import User from '../models/User';
import Task from '../models/Task';
import { logger } from '../utils/logger';

// @desc    Get all users/employees
// @route   GET /api/v1/users
// @access  Private
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const {
      role = 'all',
      status = 'all',
      department = 'all',
      search = '',
      page = '1',
      limit = '50',
    } = req.query;

    // Build query
    const query: any = {};

    // Role filter
    if (role !== 'all') {
      query.role = role;
    }

    // Status filter
    if (status !== 'all') {
      query.status = status;
    }

    // Department filter
    if (department !== 'all') {
      query.department = department;
    }

    // Search filter
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching users:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching users',
    });
  }
};

// @desc    Get single user by ID
// @route   GET /api/v1/users/:id
// @access  Private
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('leaves.reviewedBy', 'firstName lastName')
      .populate('reimbursements.approvedBy', 'firstName lastName')
      .populate('ratings.taskId', 'taskId title')
      .populate('ratings.ratedBy', 'firstName lastName');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching user:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching user',
    });
  }
};

// @desc    Create new user/employee
// @route   POST /api/v1/users
// @access  Private (admin, partner)
export const createUser = async (req: Request, res: Response) => {
  try {
    const user = await User.create(req.body);

    // Remove password from response
    const userObj = user.toObject();
    delete (userObj as any).password;

    logger.info(`New user created: ${user.email}`);

    res.status(201).json({
      status: 'success',
      data: {
        user: userObj,
      },
    });
  } catch (error: any) {
    logger.error('Error creating user:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error creating user',
    });
  }
};

// @desc    Update user
// @route   PUT /api/v1/users/:id
// @access  Private (admin, partner, manager or self)
export const updateUser = async (req: Request, res: Response) => {
  try {
    // Don't allow password update through this route
    delete req.body.password;

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    logger.info(`User updated: ${user.email}`);

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error: any) {
    logger.error('Error updating user:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating user',
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/v1/users/:id
// @access  Private (admin, partner)
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    logger.info(`User deleted: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'User deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting user:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error deleting user',
    });
  }
};

// Helper function to calculate total worked minutes for a day
const calculateWorkedMinutes = (sessions: any[]): number => {
  return sessions.reduce((total, session) => {
    if (session.punchIn && session.punchOut) {
      const punchInTime = new Date(session.punchIn).getTime();
      const punchOutTime = new Date(session.punchOut).getTime();
      const minutes = Math.floor((punchOutTime - punchInTime) / (1000 * 60));
      return total + minutes;
    }
    return total;
  }, 0);
};

// @desc    Check-in attendance (Punch In)
// @route   POST /api/v1/users/:id/attendance/check-in
// @access  Private
export const checkIn = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Get today's date string (YYYY-MM-DD) for comparison
    const todayString = new Date().toISOString().split('T')[0];

    // Find today's attendance record
    let todayAttendance = user.attendance.find((att: any) => {
      if (!att.date) return false; // Skip records without date
      try {
        const attDateString = new Date(att.date).toISOString().split('T')[0];
        return attDateString === todayString;
      } catch (e) {
        return false; // Skip invalid dates
      }
    });

    if (!todayAttendance) {
      // Clean up any invalid attendance records (without proper date) before adding new one
      user.attendance = user.attendance.filter((att: any) => {
        if (!att.date) return false;
        try {
          new Date(att.date).toISOString();
          return true;
        } catch (e) {
          return false;
        }
      }) as any;

      // Create new attendance record for today (first punch in of the day)
      const newAttendance = {
        date: new Date(),
        sessions: [
          {
            punchIn: new Date(),
            geoLocation: req.body.geoLocation || {},
          },
        ],
        totalWorkedMinutes: 0,
        status: 'present',
      };

      user.attendance.push(newAttendance as any);
      todayAttendance = user.attendance[user.attendance.length - 1];
    } else {
      // Check if there's an active session (punched in but not punched out)
      const activeSession = (todayAttendance as any).sessions.find(
        (session: any) => session.punchIn && !session.punchOut
      );

      if (activeSession) {
        return res.status(400).json({
          status: 'error',
          message: 'Already punched in. Please punch out first.',
        });
      }

      // Add new session to existing attendance record
      (todayAttendance as any).sessions.push({
        punchIn: new Date(),
        geoLocation: req.body.geoLocation || {},
      });
    }

    await user.save();

    logger.info(`User punched in: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Punched in successfully',
      data: {
        attendance: todayAttendance,
      },
    });
  } catch (error: any) {
    logger.error('Error punching in:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error punching in',
    });
  }
};

// @desc    Check-out attendance (Punch Out)
// @route   POST /api/v1/users/:id/attendance/check-out
// @access  Private
export const checkOut = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Get today's date (normalized to midnight)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's attendance record
    const todayAttendance = user.attendance.find((att: any) => {
      const attDate = new Date(att.date);
      attDate.setHours(0, 0, 0, 0);
      return attDate.getTime() === today.getTime();
    });

    if (!todayAttendance) {
      return res.status(400).json({
        status: 'error',
        message: 'No attendance record found for today. Please punch in first.',
      });
    }

    // Find the active session (punched in but not punched out)
    const activeSession = (todayAttendance as any).sessions.find(
      (session: any) => session.punchIn && !session.punchOut
    );

    if (!activeSession) {
      return res.status(400).json({
        status: 'error',
        message: 'No active session found. Please punch in first.',
      });
    }

    // Update punch out time
    activeSession.punchOut = new Date();

    // Recalculate total worked minutes
    (todayAttendance as any).totalWorkedMinutes = calculateWorkedMinutes(
      (todayAttendance as any).sessions
    );

    // Update status based on worked hours
    const workedHours = (todayAttendance as any).totalWorkedMinutes / 60;
    if (workedHours >= 8) {
      (todayAttendance as any).status = 'present';
    } else if (workedHours >= 4) {
      (todayAttendance as any).status = 'half-day';
    } else {
      (todayAttendance as any).status = 'present'; // Still marked present even if less than 4 hours
    }

    await user.save();

    logger.info(`User punched out: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Punched out successfully',
      data: {
        attendance: todayAttendance,
        workedMinutes: (todayAttendance as any).totalWorkedMinutes,
        workedHours: ((todayAttendance as any).totalWorkedMinutes / 60).toFixed(2),
      },
    });
  } catch (error: any) {
    logger.error('Error punching out:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error punching out',
    });
  }
};

// @desc    Get user attendance
// @route   GET /api/v1/users/:id/attendance
// @access  Private
export const getAttendance = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query;

    const user = await User.findById(req.params.id).select('attendance firstName lastName');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    let attendance = user.attendance;

    // Filter by date range if provided
    if (from && to) {
      const fromDate = new Date(from as string);
      const toDate = new Date(to as string);

      attendance = attendance.filter((att: any) => {
        const attDate = new Date(att.checkIn);
        return attDate >= fromDate && attDate <= toDate;
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        attendance,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching attendance:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching attendance',
    });
  }
};

// @desc    Apply for leave
// @route   POST /api/v1/users/:id/leaves
// @access  Private
export const applyLeave = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    const { type, from, to, days, reason } = req.body;

    // Check leave balance (available = total - used)
    const leaveType = user.leaveBalance[type as keyof typeof user.leaveBalance] as any;
    if (!leaveType) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid leave type: ${type}`,
      });
    }

    const available = leaveType.total - leaveType.used;
    if (available < days) {
      return res.status(400).json({
        status: 'error',
        message: `Insufficient ${type} leave balance. Available: ${available} days, Requested: ${days} days`,
      });
    }

    // Add leave application
    user.leaves.push({
      type,
      from: new Date(from),
      to: new Date(to),
      days,
      reason,
      status: 'pending',
    } as any);

    await user.save();

    logger.info(`Leave applied by: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Leave application submitted successfully',
      data: {
        leave: user.leaves[user.leaves.length - 1],
      },
    });
  } catch (error: any) {
    logger.error('Error applying leave:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error applying leave',
    });
  }
};

// @desc    Update leave status (approve/reject)
// @route   PUT /api/v1/users/leaves/:leaveId
// @access  Private (admin, partner, manager)
export const updateLeaveStatus = async (req: Request, res: Response) => {
  try {
    const { userId, status } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    const leave = user.leaves.find((l: any) => l._id.toString() === req.params.leaveId);

    if (!leave) {
      return res.status(404).json({
        status: 'error',
        message: 'Leave not found',
      });
    }

    // Update leave status
    (leave as any).status = status;
    (leave as any).reviewedBy = (req as any).user._id;
    (leave as any).reviewedAt = new Date();

    // Update leave balance if approved or rejected
    const leaveType = (leave as any).type;
    const leaveDays = (leave as any).days;

    if (status === 'approved') {
      // Increment 'used' count when approved
      const leaveBalance = user.leaveBalance[leaveType as keyof typeof user.leaveBalance] as any;
      if (leaveBalance) {
        leaveBalance.used += leaveDays;
      }
    } else if (status === 'rejected' && (leave as any).status === 'approved') {
      // If previously approved and now rejected, decrement 'used' count
      const leaveBalance = user.leaveBalance[leaveType as keyof typeof user.leaveBalance] as any;
      if (leaveBalance) {
        leaveBalance.used = Math.max(0, leaveBalance.used - leaveDays);
      }
    }

    await user.save();

    logger.info(`Leave ${status} for user: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: `Leave ${status} successfully`,
      data: {
        leave,
      },
    });
  } catch (error: any) {
    logger.error('Error updating leave status:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating leave status',
    });
  }
};

// @desc    Get user leaves
// @route   GET /api/v1/users/:id/leaves
// @access  Private
export const getLeaves = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id)
      .select('leaves leaveBalance firstName lastName')
      .populate('leaves.reviewedBy', 'firstName lastName');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        leaves: user.leaves,
        leaveBalance: user.leaveBalance,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching leaves:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching leaves',
    });
  }
};

// @desc    Get user workload/tasks
// @route   GET /api/v1/users/:id/load
// @access  Private
export const getUserLoad = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;

    // Get tasks assigned to user
    const tasks = await Task.find({
      assignedTo: userId,
      status: { $nin: ['completed', 'cancelled'] },
    })
      .populate('clientId', 'companyName')
      .sort({ dueDate: 1 });

    // Calculate workload stats
    const total = tasks.length;
    const overdue = tasks.filter((t) => t.status === 'overdue').length;
    const highPriority = tasks.filter((t) => t.priority === 'high' || t.priority === 'urgent').length;
    const dueSoon = tasks.filter((t) => {
      const dueDate = new Date(t.dueDate);
      const today = new Date();
      const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= 3 && diffDays >= 0;
    }).length;

    const estimatedHours = tasks.reduce((sum, task) => sum + (task.estimatedHours || 0), 0);

    res.status(200).json({
      status: 'success',
      data: {
        tasks,
        stats: {
          total,
          overdue,
          highPriority,
          dueSoon,
          estimatedHours,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching user load:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching user load',
    });
  }
};

// @desc    Get team statistics
// @route   GET /api/v1/users/stats/team
// @access  Private (admin, partner, manager)
export const getTeamStats = async (req: Request, res: Response) => {
  try {
    const totalEmployees = await User.countDocuments({ status: 'active' });
    const onLeave = await User.countDocuments({ status: 'on-leave' });
    const departments = await User.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]);

    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const users = await User.find({ status: 'active' }).select('attendance');
    const checkedIn = users.filter((user) => {
      return user.attendance.some((att: any) => {
        const attDate = new Date(att.date);
        attDate.setHours(0, 0, 0, 0);
        // Check if there's an active session today (punched in but not out)
        const hasActiveSession = att.sessions?.some(
          (session: any) => session.punchIn && !session.punchOut
        );
        return attDate.getTime() === today.getTime() && hasActiveSession;
      });
    }).length;

    res.status(200).json({
      status: 'success',
      data: {
        totalEmployees,
        onLeave,
        checkedIn,
        notCheckedIn: totalEmployees - checkedIn - onLeave,
        departments,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching team stats:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching team stats',
    });
  }
};

// @desc    Create reimbursement request
// @route   POST /api/v1/users/:id/reimbursements
// @access  Private
export const createReimbursement = async (req: Request, res: Response) => {
  try {
    const { amount, reason, date, paidBy } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Create reimbursement entry
    user.reimbursements.push({
      amount,
      reason,
      date,
      paidBy,
      status: 'pending',
    } as any);

    await user.save();

    logger.info(`Reimbursement request created for user: ${user.email}`);

    res.status(201).json({
      status: 'success',
      message: 'Reimbursement request submitted successfully',
      data: {
        reimbursement: user.reimbursements[user.reimbursements.length - 1],
      },
    });
  } catch (error: any) {
    logger.error('Error creating reimbursement:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error creating reimbursement',
    });
  }
};

// @desc    Update employee leave balance allocation (Admin)
// @route   PUT /api/v1/users/:id/leave-balance
// @access  Private (admin only)
export const updateLeaveBalance = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    const { leaveBalance } = req.body;

    if (!leaveBalance) {
      return res.status(400).json({
        status: 'error',
        message: 'Leave balance data is required',
      });
    }

    // Update leave balance totals (keep used as is)
    if (leaveBalance.casual?.total !== undefined) {
      user.leaveBalance.casual.total = leaveBalance.casual.total;
    }
    if (leaveBalance.earned?.total !== undefined) {
      user.leaveBalance.earned.total = leaveBalance.earned.total;
    }
    if (leaveBalance.sick?.total !== undefined) {
      user.leaveBalance.sick.total = leaveBalance.sick.total;
    }
    if (leaveBalance.bereavement?.total !== undefined) {
      user.leaveBalance.bereavement.total = leaveBalance.bereavement.total;
    }
    if (leaveBalance.publicHolidays?.total !== undefined) {
      user.leaveBalance.publicHolidays.total = leaveBalance.publicHolidays.total;
    }
    if (leaveBalance.optionalHolidays?.total !== undefined) {
      user.leaveBalance.optionalHolidays.total = leaveBalance.optionalHolidays.total;
    }

    await user.save();

    logger.info(`Leave balance updated for user: ${user.email} by admin`);

    res.status(200).json({
      status: 'success',
      message: 'Leave balance updated successfully',
      data: {
        leaveBalance: user.leaveBalance,
      },
    });
  } catch (error: any) {
    logger.error('Error updating leave balance:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error updating leave balance',
    });
  }
};
