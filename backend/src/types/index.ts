import { Document, Types } from 'mongoose';

export type UserRole = 'admin' | 'partner' | 'manager' | 'senior' | 'junior' | 'intern';

export type UserStatus = 'active' | 'inactive' | 'on-leave';

export type LeaveType = 'casual' | 'earned' | 'sick' | 'bereavement' | 'publicHolidays' | 'optionalHolidays';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export type ReimbursementStatus = 'pending' | 'approved' | 'rejected';

export type PaidBy = 'employee' | 'client' | 'auditor';

export type LocationType = 'office' | 'remote' | 'client-site';

export type Priority = 'low' | 'medium' | 'high';

export interface IAttendance {
  checkIn: Date;
  checkOut?: Date;
  geoLocation?: {
    lat: number;
    lng: number;
  };
}

export interface ILeave {
  type: LeaveType;
  from: Date;
  to: Date;
  days: number;
  status: LeaveStatus;
  reason: string;
  appliedAt: Date;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
}

export interface ILeaveBalanceType {
  used: number;
  total: number;
}

export interface ILeaveBalance {
  casual: ILeaveBalanceType;
  earned: ILeaveBalanceType;
  sick: ILeaveBalanceType;
  bereavement: ILeaveBalanceType;
  publicHolidays: ILeaveBalanceType;
  optionalHolidays: ILeaveBalanceType;
}

export interface IReimbursement {
  amount: number;
  reason: string;
  date: Date;
  paidBy: PaidBy;
  status: ReimbursementStatus;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  receiptUrl?: string;
}

export interface IPersonalTodo {
  title: string;
  priority: Priority;
  completed: boolean;
  dueDate?: Date;
  createdAt: Date;
}

export interface IRating {
  taskId: Types.ObjectId;
  rating: number;
  feedback: string;
  ratedBy: Types.ObjectId;
  date: Date;
}

export interface IOnboardingDocument {
  name: string;
  url: string;
  uploadedAt: Date;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  permissions: string[];
  profileImage?: string;
  designation: string;
  department: string;
  joiningDate: Date;
  status: UserStatus;
  location: {
    type: LocationType;
    address: string;
  };
  attendance: IAttendance[];
  leaves: ILeave[];
  leaveBalance: ILeaveBalance;
  reimbursements: IReimbursement[];
  personalTodos: IPersonalTodo[];
  ratings: IRating[];
  onboardingDocuments: IOnboardingDocument[];
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  salary?: number;
  createdAt: Date;
  updatedAt: Date;

  // Virtual fields
  fullName: string;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  generateAuthToken(): string;
  generateResetPasswordToken(): string;
}

export interface IAuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    profileImage?: string;
  };
  token: string;
  refreshToken: string;
}
