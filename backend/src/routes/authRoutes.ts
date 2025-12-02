import express from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  updateProfile,
  changePassword,
  uploadProfilePicture,
} from '../controllers/authController';
import {
  forgotPassword,
  resetPassword,
} from '../controllers/passwordController';
import { protect } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

// Protected routes
router.use(protect); // All routes after this require authentication

router.post('/logout', logout);
router.get('/me', getMe);
router.put('/update-profile', updateProfile);
router.put('/change-password', changePassword);
router.post('/upload-profile-picture', uploadSingle('profileImage'), uploadProfilePicture);

export default router;
