import { Request, Response } from 'express';
import User from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../utils/validation';
import { logger } from '../utils/logger';
import { IAuthResponse } from '../types';
import { uploadToCloudinary, deleteFromCloudinary, getPublicIdFromUrl } from '../utils/cloudinaryUpload';

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate request body
    const validatedData = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      res.status(400).json({
        status: 'error',
        message: 'User already exists with this email',
      });
      return;
    }

    // Create user
    const user = await User.create({
      ...validatedData,
      joiningDate: validatedData.joiningDate || new Date(),
      role: validatedData.role || 'junior',
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    });
    const refreshToken = generateRefreshToken((user._id as any).toString());

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    logger.info(`New user registered: ${user.email}`);

    const response: IAuthResponse = {
      user: {
        id: (user._id as any).toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        profileImage: user.profileImage,
      },
      token: accessToken,
      refreshToken,
    };

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: response,
    });
  } catch (error: any) {
    logger.error(`Registration error: ${error.message}`);

    if (error.name === 'ZodError') {
      res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Error registering user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate request body
    const validatedData = loginSchema.parse(req.body);

    // Check if user exists
    const user = await User.findOne({ email: validatedData.email }).select('+password');

    if (!user) {
      res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
      return;
    }

    // Check if user is active
    if (user.status !== 'active') {
      res.status(401).json({
        status: 'error',
        message: 'Your account is not active. Please contact administrator.',
      });
      return;
    }

    // Check password
    const isPasswordCorrect = await user.comparePassword(validatedData.password);

    if (!isPasswordCorrect) {
      res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
      return;
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    });
    const refreshToken = generateRefreshToken((user._id as any).toString());

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    logger.info(`User logged in: ${user.email}`);

    const response: IAuthResponse = {
      user: {
        id: (user._id as any).toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        profileImage: user.profileImage,
      },
      token: accessToken,
      refreshToken,
    };

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: response,
    });
  } catch (error: any) {
    logger.error(`Login error: ${error.message}`);

    if (error.name === 'ZodError') {
      res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Error logging in',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = async (_req: Request, res: Response): Promise<void> => {
  res.cookie('refreshToken', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully',
  });
};

// @desc    Refresh access token
// @route   POST /api/v1/auth/refresh-token
// @access  Public
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.cookies;

    if (!token) {
      res.status(401).json({
        status: 'error',
        message: 'Refresh token not found',
      });
      return;
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(token);

    // Get user
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    if (user.status !== 'active') {
      res.status(401).json({
        status: 'error',
        message: 'User account is not active',
      });
      return;
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      status: 'success',
      data: {
        token: accessToken,
      },
    });
  } catch (error: any) {
    logger.error(`Refresh token error: ${error.message}`);
    res.status(401).json({
      status: 'error',
      message: 'Invalid or expired refresh token',
    });
  }
};

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user;

    if (!user) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: (user._id as any).toString(),
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: user.fullName,
          phone: user.phone,
          role: user.role,
          designation: user.designation,
          department: user.department,
          status: user.status,
          profileImage: user.profileImage,
          joiningDate: user.joiningDate,
          leaveBalance: user.leaveBalance,
        },
      },
    });
  } catch (error: any) {
    logger.error(`Get me error: ${error.message}`);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching user data',
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/v1/auth/update-profile
// @access  Private
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = updateProfileSchema.parse(req.body);
    const user = req.user;

    if (!user) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      (user._id as any).toString(),
      { $set: validatedData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    logger.info(`User updated profile: ${updatedUser.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user: updatedUser },
    });
  } catch (error: any) {
    logger.error(`Update profile error: ${error.message}`);

    if (error.name === 'ZodError') {
      res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Error updating profile',
    });
  }
};

// @desc    Change password
// @route   PUT /api/v1/auth/change-password
// @access  Private
export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = changePasswordSchema.parse(req.body);
    const user = req.user;

    if (!user) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    // Get user with password
    const userWithPassword = await User.findById((user._id as any).toString()).select('+password');

    if (!userWithPassword) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    // Check current password
    const isPasswordCorrect = await userWithPassword.comparePassword(
      validatedData.currentPassword
    );

    if (!isPasswordCorrect) {
      res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect',
      });
      return;
    }

    // Update password
    userWithPassword.password = validatedData.newPassword;
    await userWithPassword.save();

    logger.info(`User changed password: ${user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    logger.error(`Change password error: ${error.message}`);

    if (error.name === 'ZodError') {
      res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Error changing password',
    });
  }
};

// @desc    Upload profile picture
// @route   POST /api/v1/auth/upload-profile-picture
// @access  Private
export const uploadProfilePicture = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user;

    if (!user) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({
        status: 'error',
        message: 'No file uploaded',
      });
      return;
    }

    // Delete old profile picture from Cloudinary if exists
    if (user.profileImage) {
      try {
        const publicId = getPublicIdFromUrl(user.profileImage);
        if (publicId) {
          await deleteFromCloudinary(publicId);
        }
      } catch (error) {
        logger.warn(`Failed to delete old profile picture: ${error}`);
      }
    }

    // Upload new profile picture to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer, 'vssane/profiles');

    // Update user's profile image
    const updatedUser = await User.findByIdAndUpdate(
      (user._id as any).toString(),
      { $set: { profileImage: result.secure_url } },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
      return;
    }

    logger.info(`User uploaded profile picture: ${updatedUser.email}`);

    res.status(200).json({
      status: 'success',
      message: 'Profile picture uploaded successfully',
      data: {
        profileImage: result.secure_url,
        user: updatedUser,
      },
    });
  } catch (error: any) {
    logger.error(`Upload profile picture error: ${error.message}`);

    res.status(500).json({
      status: 'error',
      message: 'Error uploading profile picture',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
