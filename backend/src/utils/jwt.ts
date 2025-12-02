import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

export interface IJWTPayload {
  id: Types.ObjectId | string;
  email: string;
  role: string;
}

export interface IRefreshTokenPayload {
  id: Types.ObjectId | string;
}

export const generateAccessToken = (payload: IJWTPayload): string => {
  // @ts-ignore - JWT typing issue with process.env
  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'your-secret-key',
    {
      expiresIn: process.env.JWT_EXPIRE || '15m',
    }
  );
};

export const generateRefreshToken = (userId: Types.ObjectId | string): string => {
  // @ts-ignore - JWT typing issue with process.env
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
    }
  );
};

export const verifyAccessToken = (token: string): IJWTPayload => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    ) as IJWTPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const verifyRefreshToken = (token: string): IRefreshTokenPayload => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || 'your-refresh-secret'
    ) as IRefreshTokenPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};
