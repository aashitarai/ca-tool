'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Calendar, Loader2 } from 'lucide-react';

const leaveSchema = z.object({
  type: z.enum(['casual', 'sick', 'earned']),
  from: z.string().min(1, 'Start date is required'),
  to: z.string().min(1, 'End date is required'),
  days: z.string().min(1, 'Number of days is required'),
  reason: z.string().min(10, 'Please provide a detailed reason (at least 10 characters)'),
});

type LeaveFormData = z.infer<typeof leaveSchema>;

interface ApplyLeaveFormProps {
  userId: string;
  onSuccess?: () => void;
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
  };
}

export function ApplyLeaveForm({ userId, onSuccess, leaveBalance }: ApplyLeaveFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      type: 'casual',
    },
  });

  const selectedType = watch('type');

  const onSubmit = async (data: LeaveFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const leaveData = {
        ...data,
        days: parseFloat(data.days),
      };

      await axios.post(
        `http://localhost:5000/api/v1/users/${userId}/leaves`,
        leaveData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setOpen(false);
      reset();

      if (onSuccess) {
        onSuccess();
      } else {
        router.refresh();
      }

      alert('Leave application submitted successfully!');
    } catch (error: any) {
      console.error('Error applying for leave:', error);
      alert(error.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvailableBalance = () => {
    switch (selectedType) {
      case 'casual':
        return leaveBalance.casual;
      case 'sick':
        return leaveBalance.sick;
      case 'earned':
        return leaveBalance.earned;
      default:
        return 0;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Calendar className="w-4 h-4 mr-2" />
          Apply for Leave
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply for Leave</DialogTitle>
          <DialogDescription>
            Submit your leave application for approval
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="type">Leave Type *</Label>
            <select
              id="type"
              {...register('type')}
              className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Available balance: {getAvailableBalance()} days
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="from">From Date *</Label>
              <Input
                id="from"
                type="date"
                {...register('from')}
                className={errors.from ? 'border-red-500' : ''}
              />
              {errors.from && (
                <p className="text-xs text-red-500 mt-1">{errors.from.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="to">To Date *</Label>
              <Input
                id="to"
                type="date"
                {...register('to')}
                className={errors.to ? 'border-red-500' : ''}
              />
              {errors.to && (
                <p className="text-xs text-red-500 mt-1">{errors.to.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="days">Number of Days *</Label>
            <Input
              id="days"
              type="number"
              step="0.5"
              {...register('days')}
              placeholder="e.g., 1, 1.5, 2"
              className={errors.days ? 'border-red-500' : ''}
            />
            {errors.days && (
              <p className="text-xs text-red-500 mt-1">{errors.days.message}</p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Half day can be entered as 0.5
            </p>
          </div>

          <div>
            <Label htmlFor="reason">Reason *</Label>
            <Textarea
              id="reason"
              {...register('reason')}
              placeholder="Please provide a detailed reason for your leave application..."
              rows={4}
              className={errors.reason ? 'border-red-500' : ''}
            />
            {errors.reason && (
              <p className="text-xs text-red-500 mt-1">{errors.reason.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
