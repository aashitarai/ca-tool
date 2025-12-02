'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Loader2 } from 'lucide-react';

const licenseSchema = z.object({
  type: z.string().min(2, 'License type is required'),
  licenseNumber: z.string().min(2, 'License number is required'),
  authority: z.string().min(2, 'Issuing authority is required'),
  issuedDate: z.string().min(1, 'Issued date is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
});

type LicenseFormData = z.infer<typeof licenseSchema>;

interface AddLicenseFormProps {
  clientId: string;
  onSuccess: () => void;
}

export function AddLicenseForm({ clientId, onSuccess }: AddLicenseFormProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LicenseFormData>({
    resolver: zodResolver(licenseSchema),
  });

  const onSubmit = async (data: LicenseFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login first');
        return;
      }

      await axios.post(
        `http://localhost:5000/api/v1/clients/${clientId}/licenses`,
        data,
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
      console.error('Error adding license:', error);
      alert(error.response?.data?.message || 'Failed to add license');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add License</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Business License</DialogTitle>
          <DialogDescription>
            Add a new license for this client
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="type">License Type *</Label>
            <select
              id="type"
              {...register('type')}
              className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select license type</option>
              <option value="Shop & Establishment">Shop & Establishment</option>
              <option value="FSSAI">FSSAI</option>
              <option value="Trade License">Trade License</option>
              <option value="Import-Export Code">Import-Export Code</option>
              <option value="Professional Tax">Professional Tax</option>
              <option value="Other">Other</option>
            </select>
            {errors.type && (
              <p className="text-xs text-red-500 mt-1">{errors.type.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="licenseNumber">License Number *</Label>
            <Input
              id="licenseNumber"
              {...register('licenseNumber')}
              placeholder="e.g., ABC1234567"
              className={errors.licenseNumber ? 'border-red-500' : ''}
            />
            {errors.licenseNumber && (
              <p className="text-xs text-red-500 mt-1">{errors.licenseNumber.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="authority">Issuing Authority *</Label>
            <Input
              id="authority"
              {...register('authority')}
              placeholder="e.g., Municipal Corporation"
              className={errors.authority ? 'border-red-500' : ''}
            />
            {errors.authority && (
              <p className="text-xs text-red-500 mt-1">{errors.authority.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="issuedDate">Issued Date *</Label>
              <Input
                id="issuedDate"
                type="date"
                {...register('issuedDate')}
                className={errors.issuedDate ? 'border-red-500' : ''}
              />
              {errors.issuedDate && (
                <p className="text-xs text-red-500 mt-1">{errors.issuedDate.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="expiryDate">Expiry Date *</Label>
              <Input
                id="expiryDate"
                type="date"
                {...register('expiryDate')}
                className={errors.expiryDate ? 'border-red-500' : ''}
              />
              {errors.expiryDate && (
                <p className="text-xs text-red-500 mt-1">{errors.expiryDate.message}</p>
              )}
            </div>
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
                  Add License
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
