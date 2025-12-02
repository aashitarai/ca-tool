'use client';

import { useState } from 'react';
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
import { Plus, Loader2 } from 'lucide-react';

const portalSchema = z.object({
  name: z.string().min(2, 'Portal name is required'),
  username: z.string().min(2, 'Username is required'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  url: z.string().url('Invalid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
});

type PortalFormData = z.infer<typeof portalSchema>;

interface AddPortalFormProps {
  clientId: string;
  onSuccess: () => void;
}

export function AddPortalForm({ clientId, onSuccess }: AddPortalFormProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PortalFormData>({
    resolver: zodResolver(portalSchema),
  });

  const onSubmit = async (data: PortalFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login first');
        return;
      }

      const cleanedData = {
        ...data,
        url: data.url || undefined,
        notes: data.notes || undefined,
      };

      await axios.post(
        `http://localhost:5000/api/v1/clients/${clientId}/portals`,
        cleanedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Success
      setOpen(false);
      reset();
      onSuccess();
    } catch (error: any) {
      console.error('Error adding portal:', error);
      alert(error.response?.data?.message || 'Failed to add portal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Portal</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Portal Credentials</DialogTitle>
          <DialogDescription>
            Securely store portal login credentials
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="name">Portal Name *</Label>
            <select
              id="name"
              {...register('name')}
              className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select portal</option>
              <option value="GST Portal">GST Portal</option>
              <option value="Income Tax Portal">Income Tax Portal</option>
              <option value="MCA Portal">MCA Portal</option>
              <option value="EPFO Portal">EPFO Portal</option>
              <option value="ESIC Portal">ESIC Portal</option>
              <option value="TDS Portal">TDS Portal</option>
              <option value="Other">Other</option>
            </select>
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="username">Username *</Label>
            <Input
              id="username"
              {...register('username')}
              placeholder="e.g., userid@domain.com"
              className={errors.username ? 'border-red-500' : ''}
            />
            {errors.username && (
              <p className="text-xs text-red-500 mt-1">{errors.username.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Password *</Label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              placeholder="Enter password"
              className={errors.password ? 'border-red-500' : ''}
            />
            {errors.password && (
              <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Password will be encrypted and stored securely
            </p>
          </div>

          <div>
            <Label htmlFor="url">Portal URL</Label>
            <Input
              id="url"
              type="url"
              {...register('url')}
              placeholder="https://..."
              className={errors.url ? 'border-red-500' : ''}
            />
            {errors.url && (
              <p className="text-xs text-red-500 mt-1">{errors.url.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Additional information..."
              rows={3}
            />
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
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Portal
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
